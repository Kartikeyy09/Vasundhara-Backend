// src/routes/aboutUsAboutRoutes.js
import express from "express";
import { getAboutUsAbout, upsertAboutUsAbout, resetAboutUsAbout } from "../controllers/aboutUsAboutController.js";
import auth from "../middlewares/auth.js";
import adminOnly from "../middlewares/admin.js";
import uploadImage from "../middlewares/uploadMiddleware.js";

const router = express.Router();

// Public
router.get("/", getAboutUsAbout);

// Admin (upsert + reset)
router.post("/", auth, adminOnly, uploadImage.single("image"), upsertAboutUsAbout);
router.put("/", auth, adminOnly, uploadImage.single("image"), upsertAboutUsAbout);
router.delete("/", auth, adminOnly, resetAboutUsAbout);

export default router;