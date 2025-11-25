// src/routes/inquiryRoutes.js
import express from "express";
import {
    createInquiry,
    getAllInquiries,
    getInquiryById,
    deleteInquiry
} from "../controllers/inquiryController.js";
import auth from "../middlewares/auth.js";
import adminOnly from "../middlewares/admin.js";

const router = express.Router();

// Public
router.post("/", createInquiry);

// Admin-only
router.get("/", auth, adminOnly, getAllInquiries);
router.get("/:id", auth, adminOnly, getInquiryById);
router.delete("/:id", auth, adminOnly, deleteInquiry);

export default router;