// src/controllers/inquiryController.js
import Inquiry from "../models/Inquiry.js";
import { sendEmail } from "../utils/emailService.js";

// Foundation details to show in the receiver email
const FOUNDATION = {
    name: "Vasundhara Sanrakshan Samajik Sansthan",
    address: "House number 345, Sector H - Ayodhya Nagar, Bhopal - 462041, India",
    phone: "+91 79746 91046",
    email: process.env.EMAIL_USER || "info@vasundhara.org",
    website: process.env.FRONTEND_URL || "https://vasundhara.org",
};

// Helper: build admin email HTML
function buildAdminHtml(inquiry) {
    const receivedStr = new Date(inquiry.receivedAt || Date.now()).toLocaleString();
    return `
    <div style="font-family: Arial, sans-serif; color:#333;">
      <h2 style="margin-bottom:8px;">New Website Inquiry</h2>
      <p style="margin:0 0 12px 0;">You received a new inquiry from the contact page.</p>
      <table cellpadding="8" cellspacing="0" border="0" style="border:1px solid #eee;border-radius:6px;">
        <tr><td><b>Name</b></td><td>${inquiry.name}</td></tr>
        <tr><td><b>Email</b></td><td><a href="mailto:${inquiry.email}">${inquiry.email}</a></td></tr>
        <tr><td><b>Phone</b></td><td>${inquiry.phone}</td></tr>
        <tr><td><b>City</b></td><td>${inquiry.city || "-"}</td></tr>
        <tr><td><b>Organization</b></td><td>${inquiry.organization || "-"}</td></tr>
        <tr><td><b>Subject</b></td><td>${inquiry.subject}</td></tr>
        <tr><td style="vertical-align:top;"><b>Message</b></td><td>${inquiry.message}</td></tr>
      </table>
      <p style="font-size:12px;color:#777;margin-top:12px;">Received: ${receivedStr}</p>
    </div>
  `;
}

// Helper: build user email HTML
function buildUserHtml(inquiry) {
    const receivedStr = new Date(inquiry.receivedAt || Date.now()).toLocaleString();
    return `
    <div style="font-family: Arial, sans-serif; color:#333;">
      <h2>We've received your inquiry!</h2>
      <p>Dear ${inquiry.name},</p>
      <p>Thank you for contacting ${FOUNDATION.name}. Our team will get back to you shortly.</p>
      <p><b>Subject:</b> ${inquiry.subject}</p>
      <div style="background:#f8f8f8;border-left:4px solid #4CAF50;padding:10px 12px;margin:12px 0;">
        <div style="font-size:13px;color:#555;">Your message:</div>
        <div>${inquiry.message}</div>
      </div>

      <div style="margin-top:20px;padding:12px;border:1px solid #eaeaea;border-radius:6px;">
        <h3 style="margin:0 0 8px 0;">Contact ${FOUNDATION.name}</h3>
        <p style="margin:4px 0;"><b>Address:</b> ${FOUNDATION.address}</p>
        <p style="margin:4px 0;"><b>Phone:</b> <a href="tel:${FOUNDATION.phone.replace(/\s+/g, '')}" style="color:#1a73e8;text-decoration:none;">${FOUNDATION.phone}</a></p>
        <p style="margin:4px 0;"><b>Email:</b> <a href="mailto:${FOUNDATION.email}" style="color:#1a73e8;text-decoration:none;">${FOUNDATION.email}</a></p>
        ${FOUNDATION.website ? `<p style="margin:4px 0;"><b>Website:</b> <a href="${FOUNDATION.website}" target="_blank" style="color:#1a73e8;text-decoration:none;">${FOUNDATION.website}</a></p>` : ""}
      </div>

      <p style="font-size:12px;color:#777;margin-top:12px;">Received: ${receivedStr}</p>
      <p>— Team ${FOUNDATION.name}</p>
    </div>
  `;
}

// Fire-and-forget email sending (non-blocking)
function sendInquiryEmails(inquiry) {
    const adminEmail = process.env.ADMIN_EMAIL;
    const tasks = [];

    if (adminEmail) {
        tasks.push(
            sendEmail({
                to: adminEmail,
                subject: `New Inquiry: ${inquiry.subject}`,
                html: buildAdminHtml(inquiry),
            })
        );
    } else {
        console.warn("ADMIN_EMAIL not set — skipping admin notification email.");
    }

    tasks.push(
        sendEmail({
            to: inquiry.email,
            subject: `Thank you for your inquiry, ${inquiry.name} — ${FOUNDATION.name}`,
            html: buildUserHtml(inquiry),
        })
    );

    // Run concurrently; do not await (non-blocking)
    Promise.allSettled(tasks).then((results) => {
        results.forEach((r, i) => {
            if (r.status === "rejected") {
                console.error("Email send failed:", r.reason?.message || r.reason);
            }
        });
    }).catch((err) => {
        console.error("Unexpected email error:", err);
    });
}

// Create Inquiry (public)
export const createInquiry = async (req, res, next) => {
    try {
        const {
            name,
            email,
            phone,
            city,
            organization,
            subject,
            message,
            company, // alias
        } = req.body;

        if (!name || !email || !phone || !message) {
            res.status(400);
            throw new Error("Name, email, phone, and message are required.");
        }

        const orgValue = organization || company || "";
        const finalSubject = subject && String(subject).trim() !== "" ? subject : "New Contact Inquiry";

        // Save quickly
        const inquiry = await Inquiry.create({
            name: String(name).trim(),
            email: String(email).trim(),
            phone: String(phone).trim(),
            city: city ? String(city).trim() : "",
            organization: orgValue ? String(orgValue).trim() : "",
            subject: finalSubject,
            message: String(message).trim(),
        });

        // Respond immediately
        res.status(201).json({ message: "Inquiry submitted successfully", data: inquiry });

        // Send emails in the background (does not block response)
        setImmediate(() => sendInquiryEmails(inquiry));
    } catch (err) {
        next(err);
    }
};

// Admin: Get all
export const getAllInquiries = async (req, res, next) => {
    try {
        const list = await Inquiry.find().sort({ createdAt: -1 });
        res.status(200).json(list);
    } catch (err) {
        next(err);
    }
};

// Admin: Get by ID (also mark as Read)
export const getInquiryById = async (req, res, next) => {
    try {
        const inquiry = await Inquiry.findById(req.params.id);
        if (!inquiry) {
            res.status(404);
            throw new Error("Inquiry not found");
        }
        if (inquiry.status === "New") {
            inquiry.status = "Read";
            await inquiry.save();
        }
        res.status(200).json(inquiry);
    } catch (err) {
        next(err);
    }
};

// Admin: Delete
export const deleteInquiry = async (req, res, next) => {
    try {
        const deleted = await Inquiry.findByIdAndDelete(req.params.id);
        if (!deleted) {
            res.status(404);
            throw new Error("Inquiry not found");
        }
        res.status(200).json({ message: "Inquiry deleted successfully" });
    } catch (err) {
        next(err);
    }
};