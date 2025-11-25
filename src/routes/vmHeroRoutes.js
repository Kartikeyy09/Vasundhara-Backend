// src/routes/vmHeroRoutes.js
import express from "express";
import { getVmHero, upsertVmHero, resetVmHero } from "../controllers/vmHeroController.js";
import auth from "../middlewares/auth.js";
import adminOnly from "../middlewares/admin.js";
import uploadImage from "../middlewares/uploadMiddleware.js";

const router = express.Router();

// Public
router.get("/", getVmHero);

// Admin (upsert + reset)
router.post("/", auth, adminOnly, uploadImage.single("image"), upsertVmHero);
router.put("/", auth, adminOnly, uploadImage.single("image"), upsertVmHero);
router.delete("/", auth, adminOnly, resetVmHero);

export default router;