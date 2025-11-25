// src/routes/vmItemRoutes.js
import express from "express";
import {
    listVmItems,
    getVmItemById,
    createVmItem,
    updateVmItem,
    deleteVmItem,
    deleteAllVmItems,
} from "../controllers/vmItemController.js";
import auth from "../middlewares/auth.js";
import adminOnly from "../middlewares/admin.js";
import uploadImage from "../middlewares/uploadMiddleware.js";

const router = express.Router();

// Public
router.get("/", listVmItems);       // Optional filter: ?type=mission
router.get("/:id", getVmItemById);

// Admin
router.post("/", auth, adminOnly, uploadImage.single("image"), createVmItem);
router.put("/:id", auth, adminOnly, uploadImage.single("image"), updateVmItem);
router.delete("/:id", auth, adminOnly, deleteVmItem);
router.delete("/", auth, adminOnly, deleteAllVmItems); // optional bulk reset

export default router;