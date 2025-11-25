// src/routes/statsRoutes.js
import express from "express";
import {
    getAllStats,
    getStatById,
    createStat,
    updateStat,
    deleteStat,
    deleteAllStats,
} from "../controllers/statsController.js";
import auth from "../middlewares/auth.js";
import adminOnly from "../middlewares/admin.js";

const router = express.Router();

// Public
router.get("/", getAllStats);
router.get("/:id", getStatById);

// Admin-only writes
router.post("/", auth, adminOnly, createStat);
router.put("/:id", auth, adminOnly, updateStat);
router.delete("/:id", auth, adminOnly, deleteStat);
// Optional bulk delete to reset
router.delete("/", auth, adminOnly, deleteAllStats);

export default router;