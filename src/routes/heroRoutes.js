// src/routes/heroRoutes.js
import express from "express";
import {
    listHeroes,
    getHeroById,
    createHero,
    updateHero,
    deleteHero,
    deleteAllHeroes,
} from "../controllers/heroController.js";
import auth from "../middlewares/auth.js";
import adminOnly from "../middlewares/admin.js";
import uploadImage from "../middlewares/uploadMiddleware.js";

const router = express.Router();

// Public
router.get("/", listHeroes);
router.get("/:id", getHeroById);

// Admin-only writes
router.post("/", auth, adminOnly, uploadImage.single("image"), createHero);
router.put("/:id", auth, adminOnly, uploadImage.single("image"), updateHero);
router.delete("/:id", auth, adminOnly, deleteHero);

// Optional bulk delete
router.delete("/", auth, adminOnly, deleteAllHeroes);

export default router;