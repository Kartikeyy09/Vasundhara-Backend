// src/routes/aboutVideoRoutes.js
import express from "express";
import {
    listAboutVideos,
    getAboutVideoById,
    createAboutVideo,
    updateAboutVideo,
    deleteAboutVideo,
    deleteAllAboutVideos,
} from "../controllers/aboutVideoController.js";
import auth from "../middlewares/auth.js";
import adminOnly from "../middlewares/admin.js";

const router = express.Router();

// Public (no auth)
router.get("/", listAboutVideos);
router.get("/:id", getAboutVideoById);

// Admin-only writes
router.post("/", auth, adminOnly, createAboutVideo);
router.put("/:id", auth, adminOnly, updateAboutVideo);
router.delete("/:id", auth, adminOnly, deleteAboutVideo);

// Optional: bulk delete/reset
router.delete("/", auth, adminOnly, deleteAllAboutVideos);

export default router;