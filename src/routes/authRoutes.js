// src/routes/authRoutes.js
import express from "express";
import {
    signup,
    login,
    logout,
    changePassword,
    forgotPassword,
    resetPassword,
} from "../controllers/authController.js";
import auth from "../middlewares/auth.js";

const router = express.Router();
router.get("/me", auth, (req, res) => res.json({ user: req.user }));

router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);

router.put("/change-password", auth, changePassword);

router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

export default router;