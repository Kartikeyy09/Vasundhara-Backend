// src/routes/profileRoutes.js
import express from "express";
import {
    getProfile,
    getProfileAdmin,
    upsertProfile,
    updateProfilePicture,
    deleteProfilePicture,
    resetProfile,
} from "../controllers/profileController.js";
import auth from "../middlewares/auth.js";
import adminOnly from "../middlewares/admin.js";
import uploadImage from "../middlewares/uploadMiddleware.js";

const router = express.Router();

// ==================== PUBLIC ROUTES ====================
// Get profile for public website display
router.get("/", getProfile);

// ==================== ADMIN ROUTES ====================
// Get profile for admin panel
router.get("/admin", auth, adminOnly, getProfileAdmin);

// Create/Update profile (upsert) - accepts profilePicture file
router.post("/", auth, adminOnly, uploadImage.single("profilePicture"), upsertProfile);
router.put("/", auth, adminOnly, uploadImage.single("profilePicture"), upsertProfile);

// Update profile picture only
router.put("/picture", auth, adminOnly, uploadImage.single("profilePicture"), updateProfilePicture);
router.post("/picture", auth, adminOnly, uploadImage.single("profilePicture"), updateProfilePicture);

// Delete profile picture only
router.delete("/picture", auth, adminOnly, deleteProfilePicture);

// Reset profile to defaults
router.delete("/reset", auth, adminOnly, resetProfile);

export default router;