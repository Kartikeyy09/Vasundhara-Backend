// src/routes/aboutUsHeroRoutes.js
import express from "express";
import {
    listAboutUsHeroes,
    getAboutUsHeroById,
    createAboutUsHero,
    updateAboutUsHero,
    deleteAboutUsHero,
    deleteAllAboutUsHeroes,
} from "../controllers/aboutUsHeroController.js";
import auth from "../middlewares/auth.js";
import adminOnly from "../middlewares/admin.js";
import uploadImage from "../middlewares/uploadMiddleware.js";

const router = express.Router();

// Public
router.get("/", listAboutUsHeroes);
router.get("/:id", getAboutUsHeroById);

// Admin
router.post("/", auth, adminOnly, uploadImage.single("image"), createAboutUsHero);
router.put("/:id", auth, adminOnly, uploadImage.single("image"), updateAboutUsHero);
router.delete("/:id", auth, adminOnly, deleteAboutUsHero);
router.delete("/", auth, adminOnly, deleteAllAboutUsHeroes);

export default router;