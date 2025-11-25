// src/routes/aboutRoutes.js
import express from "express";
import {
    getAllAbouts,
    getAboutById,
    createAbout,
    updateAbout,
    deleteAbout,
    deleteAllAbouts,
} from "../controllers/aboutController.js";
import auth from "../middlewares/auth.js";
import adminOnly from "../middlewares/admin.js";
import uploadImage from "../middlewares/uploadMiddleware.js";

const router = express.Router();

// Public
router.get("/", getAllAbouts);
router.get("/:id", getAboutById);

// Admin-only writes
router.post("/", auth, adminOnly, uploadImage.single("mainImage"), createAbout);
router.put("/:id", auth, adminOnly, uploadImage.single("mainImage"), updateAbout);
router.delete("/:id", auth, adminOnly, deleteAbout);

// Optional: bulk delete/reset
router.delete("/", auth, adminOnly, deleteAllAbouts);

export default router;