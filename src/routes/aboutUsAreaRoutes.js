// src/routes/aboutUsAreaRoutes.js
import express from "express";
import {
    listAreas,
    getAreaById,
    createArea,
    updateArea,
    deleteArea,
    deleteAllAreas,
} from "../controllers/aboutUsAreaController.js";
import auth from "../middlewares/auth.js";
import adminOnly from "../middlewares/admin.js";
import uploadImage from "../middlewares/uploadMiddleware.js";

const router = express.Router();

// Public
router.get("/", listAreas);
router.get("/:id", getAreaById);

// Admin
router.post("/", auth, adminOnly, uploadImage.single("image"), createArea);
router.put("/:id", auth, adminOnly, uploadImage.single("image"), updateArea);
router.delete("/:id", auth, adminOnly, deleteArea);
router.delete("/", auth, adminOnly, deleteAllAreas);

export default router;