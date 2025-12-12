// src/routes/dashboardRoutes.js
import express from "express";
import {
    getDashboardStats,
    getInquiryAnalytics,
    getInvoiceAnalytics,
    getContentAnalytics,
    getQuickCounts,
    getRecentActivity,
} from "../controllers/dashboardController.js";
import auth from "../middlewares/auth.js";
import adminOnly from "../middlewares/admin.js";

const router = express.Router();

// All dashboard routes are admin-only
router.use(auth, adminOnly);

// Main dashboard stats (overview)
router.get("/stats", getDashboardStats);

// Quick counts (lightweight)
router.get("/counts", getQuickCounts);

// Recent activity feed
router.get("/activity", getRecentActivity);

// Detailed analytics
router.get("/inquiries/analytics", getInquiryAnalytics);   // ?period=7days|30days|12months|year
router.get("/invoices/analytics", getInvoiceAnalytics);     // ?period=30days|12months|year|all
router.get("/content/analytics", getContentAnalytics);

export default router;