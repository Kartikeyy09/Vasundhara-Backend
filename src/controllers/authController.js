// src/controllers/authController.js
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { sendEmail } from "../utils/emailService.js";
import { JWT_SECRET, JWT_EXPIRES_IN } from "../config/jwt.js";

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

const signToken = (user) =>
    jwt.sign(
        { id: user._id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
    );

// Signup
export const signup = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: "Name, email, and password are required." });
        }

        const existing = await User.findOne({ email: email.toLowerCase() });
        if (existing) {
            return res.status(400).json({ message: "An account with this email already exists." });
        }

        const hashed = await bcrypt.hash(password, 12);
        const user = await User.create({
            name,
            email: email.toLowerCase(),
            password: hashed,
            role: role || undefined,
        });

        return res.status(201).json({
            message: "Signup successful. Please login.",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });
    } catch (err) {
        console.error("Signup error:", err);
        if (err.code === 11000) {
            return res.status(400).json({ message: "Email is already registered." });
        }
        return res.status(500).json({ message: "Server error during signup." });
    }
};

// Login
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email: (email || "").toLowerCase() }).select("+password");

        if (!user) return res.status(404).json({ message: "User not found." });

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(400).json({ message: "Invalid credentials." });

        const token = signToken(user);

        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });
    } catch (err) {
        console.error("Login error:", err);
        return res.status(500).json({ message: "Server error during login." });
    }
};

// Logout (stateless JWT)
export const logout = async (req, res) => {
    try {
        return res.status(200).json({ message: "Logout successful" });
    } catch {
        return res.status(500).json({ message: "Logout error" });
    }
};

// Change Password (protected)
export const changePassword = async (req, res) => {
    try {
        const userId = req.user?.id;
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ message: "Current and new passwords are required." });
        }
        if (newPassword.length < 6) {
            return res.status(400).json({ message: "New password must be at least 6 characters." });
        }

        const user = await User.findById(userId).select("+password");
        if (!user) return res.status(404).json({ message: "User not found." });

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) return res.status(400).json({ message: "Current password is incorrect." });

        user.password = await bcrypt.hash(newPassword, 12);
        user.passwordChangedAt = new Date();
        await user.save();

        return res.status(200).json({ message: "Password changed successfully." });
    } catch (err) {
        console.error("Change password error:", err);
        return res.status(500).json({ message: "Server error while changing password." });
    }
};

// Forgot Password
export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ message: "Email is required." });

        const user = await User.findOne({ email: email.toLowerCase() });
        // Always respond with success for privacy
        if (!user) {
            return res.status(200).json({ message: "If an account exists, a reset link has been sent." });
        }

        const resetToken = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "15m" });
        const resetLink = `${FRONTEND_URL}/reset-password/${resetToken}`;

        const html = `
      <div style="font-family: Arial, sans-serif; color:#333;">
        <h2>Vasundhara Password Reset</h2>
        <p>Hello ${user.name || user.email},</p>
        <p>Click the button below to reset your password. This link is valid for 15 minutes.</p>
        <p><a href="${resetLink}" style="background:#4CAF50;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none;">Reset Password</a></p>
        <p>If the button doesn’t work, copy and paste this link in your browser:</p>
        <p><a href="${resetLink}">${resetLink}</a></p>
        <br/>
        <p>— Vasundhara Team</p>
      </div>
    `;

        await sendEmail({
            to: user.email,
            subject: "Vasundhara - Password Reset",
            html,
            text: `Reset your password: ${resetLink}`,
        });

        return res.status(200).json({ message: "If an account exists, a reset link has been sent." });
    } catch (err) {
        console.error("Forgot password error:", err);
        return res.status(500).json({ message: "Server error while sending reset link." });
    }
};

// Reset Password
export const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        if (!password || password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters." });
        }

        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await User.findById(decoded.id).select("+password");
        if (!user) return res.status(404).json({ message: "User not found." });

        user.password = await bcrypt.hash(password, 12);
        user.passwordChangedAt = new Date();
        await user.save();

        return res.status(200).json({ message: "Password has been reset successfully." });
    } catch (err) {
        if (err.name === "TokenExpiredError" || err.name === "JsonWebTokenError") {
            return res.status(401).json({ message: "Invalid or expired reset token." });
        }
        console.error("Reset password error:", err);
        return res.status(500).json({ message: "Server error while resetting password." });
    }
};