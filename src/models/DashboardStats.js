// src/models/DashboardStats.js
import mongoose from "mongoose";

// Optional: Cache stats to avoid recalculating on every request
const dashboardStatsSchema = new mongoose.Schema(
    {
        key: { type: String, required: true, unique: true, default: "main" },

        // Cached counts
        totalInquiries: { type: Number, default: 0 },
        newInquiries: { type: Number, default: 0 },
        totalInvoices: { type: Number, default: 0 },
        totalOurWork: { type: Number, default: 0 },
        totalHeroSlides: { type: Number, default: 0 },
        totalStats: { type: Number, default: 0 },
        totalAboutItems: { type: Number, default: 0 },
        totalVideos: { type: Number, default: 0 },
        totalAboutUsHeroes: { type: Number, default: 0 },
        totalAboutUsAreas: { type: Number, default: 0 },
        totalVmItems: { type: Number, default: 0 },
        totalUsers: { type: Number, default: 0 },

        // Revenue/Invoice stats
        totalRevenue: { type: Number, default: 0 },
        monthlyRevenue: { type: Number, default: 0 },

        // Last updated
        lastCalculated: { type: Date, default: Date.now },
    },
    { timestamps: true }
);

const DashboardStats = mongoose.model("DashboardStats", dashboardStatsSchema);
export default DashboardStats;