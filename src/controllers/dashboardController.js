// src/controllers/dashboardController.js
import mongoose from "mongoose";

// Import all models
import Inquiry from "../models/Inquiry.js";
import Invoice from "../models/invoice.model.js";
import OurWork from "../models/OurWork.js";
import Hero from "../models/Hero.js";
import Stat from "../models/Stats.js";
import About from "../models/About.js";
import AboutVideo from "../models/AboutVideo.js";
import AboutUsHero from "../models/AboutUsHero.js";
import AboutUsAbout from "../models/AboutUsAbout.js";
import AboutUsArea from "../models/AboutUsArea.js";
import VisionMissionHero from "../models/VisionMissionHero.js";
import VisionMissionItem from "../models/VisionMissionItem.js";
import User from "../models/User.js";
import Profile from "../models/Profile.js";

// ==================== HELPER FUNCTIONS ====================

// Get date ranges
const getDateRanges = () => {
    const now = new Date();

    // Today
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayEnd = new Date(todayStart);
    todayEnd.setDate(todayEnd.getDate() + 1);

    // This week (Sunday to Saturday)
    const weekStart = new Date(todayStart);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);

    // This month
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    // Last month
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 1);

    // This year
    const yearStart = new Date(now.getFullYear(), 0, 1);
    const yearEnd = new Date(now.getFullYear() + 1, 0, 1);

    // Last 7 days
    const last7Days = new Date(todayStart);
    last7Days.setDate(last7Days.getDate() - 7);

    // Last 30 days
    const last30Days = new Date(todayStart);
    last30Days.setDate(last30Days.getDate() - 30);

    // Last 12 months
    const last12Months = new Date(todayStart);
    last12Months.setMonth(last12Months.getMonth() - 12);

    return {
        now,
        todayStart,
        todayEnd,
        weekStart,
        weekEnd,
        monthStart,
        monthEnd,
        lastMonthStart,
        lastMonthEnd,
        yearStart,
        yearEnd,
        last7Days,
        last30Days,
        last12Months,
    };
};

// Calculate percentage change
const calculateChange = (current, previous) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100);
};

// ==================== MAIN STATS ENDPOINT ====================

// GET /api/dashboard/stats - Main dashboard statistics
export const getDashboardStats = async (req, res, next) => {
    try {
        const dates = getDateRanges();

        // Run all count queries in parallel for performance
        const [
            // Total counts
            totalInquiries,
            newInquiries,
            readInquiries,
            totalInvoices,
            totalOurWork,
            totalHeroSlides,
            totalStats,
            totalAboutItems,
            totalVideos,
            totalAboutUsHeroes,
            totalAboutUsAreas,
            totalVmItems,
            totalUsers,

            // Time-based counts
            todayInquiries,
            weekInquiries,
            monthInquiries,
            lastMonthInquiries,

            todayInvoices,
            monthInvoices,
            lastMonthInvoices,

            // Revenue calculations
            totalRevenueAgg,
            monthRevenueAgg,
            lastMonthRevenueAgg,
            yearRevenueAgg,
        ] = await Promise.all([
            // Total counts
            Inquiry.countDocuments(),
            Inquiry.countDocuments({ status: "New" }),
            Inquiry.countDocuments({ status: "Read" }),
            Invoice.countDocuments(),
            OurWork.countDocuments(),
            Hero.countDocuments(),
            Stat.countDocuments(),
            About.countDocuments(),
            AboutVideo.countDocuments(),
            AboutUsHero.countDocuments(),
            AboutUsArea.countDocuments(),
            VisionMissionItem.countDocuments(),
            User.countDocuments(),

            // Time-based inquiry counts
            Inquiry.countDocuments({ createdAt: { $gte: dates.todayStart, $lt: dates.todayEnd } }),
            Inquiry.countDocuments({ createdAt: { $gte: dates.weekStart, $lt: dates.weekEnd } }),
            Inquiry.countDocuments({ createdAt: { $gte: dates.monthStart, $lt: dates.monthEnd } }),
            Inquiry.countDocuments({ createdAt: { $gte: dates.lastMonthStart, $lt: dates.lastMonthEnd } }),

            // Time-based invoice counts
            Invoice.countDocuments({ createdAt: { $gte: dates.todayStart, $lt: dates.todayEnd } }),
            Invoice.countDocuments({ createdAt: { $gte: dates.monthStart, $lt: dates.monthEnd } }),
            Invoice.countDocuments({ createdAt: { $gte: dates.lastMonthStart, $lt: dates.lastMonthEnd } }),

            // Revenue aggregations
            Invoice.aggregate([
                { $unwind: "$items" },
                {
                    $group: {
                        _id: null,
                        total: {
                            $sum: {
                                $add: [
                                    "$items.amount",
                                    { $multiply: ["$items.amount", { $divide: ["$items.cgstRate", 100] }] },
                                    { $multiply: ["$items.amount", { $divide: ["$items.sgstRate", 100] }] },
                                    { $multiply: ["$items.amount", { $divide: ["$items.igstRate", 100] }] },
                                ],
                            },
                        },
                    },
                },
            ]),
            Invoice.aggregate([
                { $match: { createdAt: { $gte: dates.monthStart, $lt: dates.monthEnd } } },
                { $unwind: "$items" },
                {
                    $group: {
                        _id: null,
                        total: {
                            $sum: {
                                $add: [
                                    "$items.amount",
                                    { $multiply: ["$items.amount", { $divide: ["$items.cgstRate", 100] }] },
                                    { $multiply: ["$items.amount", { $divide: ["$items.sgstRate", 100] }] },
                                    { $multiply: ["$items.amount", { $divide: ["$items.igstRate", 100] }] },
                                ],
                            },
                        },
                    },
                },
            ]),
            Invoice.aggregate([
                { $match: { createdAt: { $gte: dates.lastMonthStart, $lt: dates.lastMonthEnd } } },
                { $unwind: "$items" },
                {
                    $group: {
                        _id: null,
                        total: {
                            $sum: {
                                $add: [
                                    "$items.amount",
                                    { $multiply: ["$items.amount", { $divide: ["$items.cgstRate", 100] }] },
                                    { $multiply: ["$items.amount", { $divide: ["$items.sgstRate", 100] }] },
                                    { $multiply: ["$items.amount", { $divide: ["$items.igstRate", 100] }] },
                                ],
                            },
                        },
                    },
                },
            ]),
            Invoice.aggregate([
                { $match: { createdAt: { $gte: dates.yearStart, $lt: dates.yearEnd } } },
                { $unwind: "$items" },
                {
                    $group: {
                        _id: null,
                        total: {
                            $sum: {
                                $add: [
                                    "$items.amount",
                                    { $multiply: ["$items.amount", { $divide: ["$items.cgstRate", 100] }] },
                                    { $multiply: ["$items.amount", { $divide: ["$items.sgstRate", 100] }] },
                                    { $multiply: ["$items.amount", { $divide: ["$items.igstRate", 100] }] },
                                ],
                            },
                        },
                    },
                },
            ]),
        ]);

        // Extract revenue values
        const totalRevenue = totalRevenueAgg[0]?.total || 0;
        const monthRevenue = monthRevenueAgg[0]?.total || 0;
        const lastMonthRevenue = lastMonthRevenueAgg[0]?.total || 0;
        const yearRevenue = yearRevenueAgg[0]?.total || 0;

        // Calculate percentage changes
        const inquiryChange = calculateChange(monthInquiries, lastMonthInquiries);
        const invoiceChange = calculateChange(monthInvoices, lastMonthInvoices);
        const revenueChange = calculateChange(monthRevenue, lastMonthRevenue);

        res.status(200).json({
            success: true,
            data: {
                // Overview cards
                overview: {
                    inquiries: {
                        total: totalInquiries,
                        new: newInquiries,
                        read: readInquiries,
                        today: todayInquiries,
                        thisWeek: weekInquiries,
                        thisMonth: monthInquiries,
                        lastMonth: lastMonthInquiries,
                        changePercent: inquiryChange,
                        trend: inquiryChange >= 0 ? "up" : "down",
                    },
                    invoices: {
                        total: totalInvoices,
                        today: todayInvoices,
                        thisMonth: monthInvoices,
                        lastMonth: lastMonthInvoices,
                        changePercent: invoiceChange,
                        trend: invoiceChange >= 0 ? "up" : "down",
                    },
                    revenue: {
                        total: Math.round(totalRevenue * 100) / 100,
                        thisMonth: Math.round(monthRevenue * 100) / 100,
                        lastMonth: Math.round(lastMonthRevenue * 100) / 100,
                        thisYear: Math.round(yearRevenue * 100) / 100,
                        changePercent: revenueChange,
                        trend: revenueChange >= 0 ? "up" : "down",
                        currency: "INR",
                    },
                    projects: {
                        total: totalOurWork,
                    },
                },

                // Content counts (for CMS overview)
                content: {
                    home: {
                        heroSlides: totalHeroSlides,
                        stats: totalStats,
                        aboutItems: totalAboutItems,
                        videos: totalVideos,
                    },
                    aboutUs: {
                        heroImages: totalAboutUsHeroes,
                        areas: totalAboutUsAreas,
                    },
                    visionMission: {
                        items: totalVmItems,
                    },
                    ourWork: {
                        projects: totalOurWork,
                    },
                },

                // System info
                system: {
                    totalUsers,
                    lastUpdated: new Date().toISOString(),
                },
            },
        });
    } catch (err) {
        next(err);
    }
};

// ==================== INQUIRY ANALYTICS ====================

// GET /api/dashboard/inquiries/analytics
export const getInquiryAnalytics = async (req, res, next) => {
    try {
        const dates = getDateRanges();
        const { period = "30days" } = req.query; // 7days, 30days, 12months, year

        let startDate, groupFormat, dateFormat;

        switch (period) {
            case "7days":
                startDate = dates.last7Days;
                groupFormat = { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } };
                dateFormat = "daily";
                break;
            case "12months":
                startDate = dates.last12Months;
                groupFormat = { $dateToString: { format: "%Y-%m", date: "$createdAt" } };
                dateFormat = "monthly";
                break;
            case "year":
                startDate = dates.yearStart;
                groupFormat = { $dateToString: { format: "%Y-%m", date: "$createdAt" } };
                dateFormat = "monthly";
                break;
            case "30days":
            default:
                startDate = dates.last30Days;
                groupFormat = { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } };
                dateFormat = "daily";
                break;
        }

        // Inquiries over time
        const inquiriesOverTime = await Inquiry.aggregate([
            { $match: { createdAt: { $gte: startDate } } },
            {
                $group: {
                    _id: groupFormat,
                    count: { $sum: 1 },
                    newCount: { $sum: { $cond: [{ $eq: ["$status", "New"] }, 1, 0] } },
                    readCount: { $sum: { $cond: [{ $eq: ["$status", "Read"] }, 1, 0] } },
                },
            },
            { $sort: { _id: 1 } },
            {
                $project: {
                    _id: 0,
                    date: "$_id",
                    count: 1,
                    newCount: 1,
                    readCount: 1,
                },
            },
        ]);

        // Inquiries by city
        const inquiriesByCity = await Inquiry.aggregate([
            { $match: { city: { $ne: "", $exists: true } } },
            {
                $group: {
                    _id: "$city",
                    count: { $sum: 1 },
                },
            },
            { $sort: { count: -1 } },
            { $limit: 10 },
            {
                $project: {
                    _id: 0,
                    city: "$_id",
                    count: 1,
                },
            },
        ]);

        // Inquiries by organization
        const inquiriesByOrganization = await Inquiry.aggregate([
            { $match: { organization: { $ne: "", $exists: true } } },
            {
                $group: {
                    _id: "$organization",
                    count: { $sum: 1 },
                },
            },
            { $sort: { count: -1 } },
            { $limit: 10 },
            {
                $project: {
                    _id: 0,
                    organization: "$_id",
                    count: 1,
                },
            },
        ]);

        // Status distribution
        const statusDistribution = await Inquiry.aggregate([
            {
                $group: {
                    _id: "$status",
                    count: { $sum: 1 },
                },
            },
            {
                $project: {
                    _id: 0,
                    status: "$_id",
                    count: 1,
                },
            },
        ]);

        // Recent inquiries
        const recentInquiries = await Inquiry.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .select("name email subject status createdAt city")
            .lean();

        res.status(200).json({
            success: true,
            data: {
                period,
                dateFormat,
                chart: {
                    inquiriesOverTime,
                },
                distribution: {
                    byCity: inquiriesByCity,
                    byOrganization: inquiriesByOrganization,
                    byStatus: statusDistribution,
                },
                recent: recentInquiries.map((inq) => ({
                    id: inq._id,
                    name: inq.name,
                    email: inq.email,
                    subject: inq.subject,
                    status: inq.status,
                    city: inq.city || "-",
                    createdAt: inq.createdAt,
                })),
            },
        });
    } catch (err) {
        next(err);
    }
};

// ==================== INVOICE/REVENUE ANALYTICS ====================

// GET /api/dashboard/invoices/analytics
export const getInvoiceAnalytics = async (req, res, next) => {
    try {
        const dates = getDateRanges();
        const { period = "12months" } = req.query; // 30days, 12months, year, all

        let startDate, groupFormat, dateFormat;

        switch (period) {
            case "30days":
                startDate = dates.last30Days;
                groupFormat = { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } };
                dateFormat = "daily";
                break;
            case "year":
                startDate = dates.yearStart;
                groupFormat = { $dateToString: { format: "%Y-%m", date: "$createdAt" } };
                dateFormat = "monthly";
                break;
            case "all":
                startDate = new Date(0); // Beginning of time
                groupFormat = { $dateToString: { format: "%Y-%m", date: "$createdAt" } };
                dateFormat = "monthly";
                break;
            case "12months":
            default:
                startDate = dates.last12Months;
                groupFormat = { $dateToString: { format: "%Y-%m", date: "$createdAt" } };
                dateFormat = "monthly";
                break;
        }

        // Revenue over time
        const revenueOverTime = await Invoice.aggregate([
            { $match: { createdAt: { $gte: startDate } } },
            { $unwind: "$items" },
            {
                $group: {
                    _id: groupFormat,
                    invoiceCount: { $addToSet: "$_id" },
                    totalAmount: { $sum: "$items.amount" },
                    totalWithTax: {
                        $sum: {
                            $add: [
                                "$items.amount",
                                { $multiply: ["$items.amount", { $divide: ["$items.cgstRate", 100] }] },
                                { $multiply: ["$items.amount", { $divide: ["$items.sgstRate", 100] }] },
                                { $multiply: ["$items.amount", { $divide: ["$items.igstRate", 100] }] },
                            ],
                        },
                    },
                    totalCgst: { $sum: { $multiply: ["$items.amount", { $divide: ["$items.cgstRate", 100] }] } },
                    totalSgst: { $sum: { $multiply: ["$items.amount", { $divide: ["$items.sgstRate", 100] }] } },
                    totalIgst: { $sum: { $multiply: ["$items.amount", { $divide: ["$items.igstRate", 100] }] } },
                },
            },
            { $sort: { _id: 1 } },
            {
                $project: {
                    _id: 0,
                    date: "$_id",
                    invoiceCount: { $size: "$invoiceCount" },
                    amount: { $round: ["$totalAmount", 2] },
                    amountWithTax: { $round: ["$totalWithTax", 2] },
                    cgst: { $round: ["$totalCgst", 2] },
                    sgst: { $round: ["$totalSgst", 2] },
                    igst: { $round: ["$totalIgst", 2] },
                },
            },
        ]);

        // Revenue by buyer/client
        const revenueByBuyer = await Invoice.aggregate([
            { $unwind: "$items" },
            {
                $group: {
                    _id: "$buyerName",
                    invoiceCount: { $addToSet: "$_id" },
                    totalRevenue: {
                        $sum: {
                            $add: [
                                "$items.amount",
                                { $multiply: ["$items.amount", { $divide: ["$items.cgstRate", 100] }] },
                                { $multiply: ["$items.amount", { $divide: ["$items.sgstRate", 100] }] },
                                { $multiply: ["$items.amount", { $divide: ["$items.igstRate", 100] }] },
                            ],
                        },
                    },
                },
            },
            { $sort: { totalRevenue: -1 } },
            { $limit: 10 },
            {
                $project: {
                    _id: 0,
                    buyer: "$_id",
                    invoiceCount: { $size: "$invoiceCount" },
                    revenue: { $round: ["$totalRevenue", 2] },
                },
            },
        ]);

        // Revenue by state
        const revenueByState = await Invoice.aggregate([
            { $unwind: "$items" },
            {
                $group: {
                    _id: "$buyerState",
                    invoiceCount: { $addToSet: "$_id" },
                    totalRevenue: {
                        $sum: {
                            $add: [
                                "$items.amount",
                                { $multiply: ["$items.amount", { $divide: ["$items.cgstRate", 100] }] },
                                { $multiply: ["$items.amount", { $divide: ["$items.sgstRate", 100] }] },
                                { $multiply: ["$items.amount", { $divide: ["$items.igstRate", 100] }] },
                            ],
                        },
                    },
                },
            },
            { $sort: { totalRevenue: -1 } },
            { $limit: 10 },
            {
                $project: {
                    _id: 0,
                    state: "$_id",
                    invoiceCount: { $size: "$invoiceCount" },
                    revenue: { $round: ["$totalRevenue", 2] },
                },
            },
        ]);

        // Recent invoices
        const recentInvoices = await Invoice.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .select("invoiceNo buyerName invoiceDate items createdAt")
            .lean();

        // Calculate totals for recent invoices
        const recentWithTotals = recentInvoices.map((inv) => {
            const total = inv.items.reduce((sum, item) => {
                const base = item.amount || 0;
                const cgst = base * ((item.cgstRate || 0) / 100);
                const sgst = base * ((item.sgstRate || 0) / 100);
                const igst = base * ((item.igstRate || 0) / 100);
                return sum + base + cgst + sgst + igst;
            }, 0);

            return {
                id: inv._id,
                invoiceNo: inv.invoiceNo,
                buyerName: inv.buyerName,
                invoiceDate: inv.invoiceDate,
                total: Math.round(total * 100) / 100,
                createdAt: inv.createdAt,
            };
        });

        // Summary stats
        const summaryAgg = await Invoice.aggregate([
            { $unwind: "$items" },
            {
                $group: {
                    _id: null,
                    totalInvoices: { $addToSet: "$_id" },
                    totalAmount: { $sum: "$items.amount" },
                    totalWithTax: {
                        $sum: {
                            $add: [
                                "$items.amount",
                                { $multiply: ["$items.amount", { $divide: ["$items.cgstRate", 100] }] },
                                { $multiply: ["$items.amount", { $divide: ["$items.sgstRate", 100] }] },
                                { $multiply: ["$items.amount", { $divide: ["$items.igstRate", 100] }] },
                            ],
                        },
                    },
                    totalTax: {
                        $sum: {
                            $add: [
                                { $multiply: ["$items.amount", { $divide: ["$items.cgstRate", 100] }] },
                                { $multiply: ["$items.amount", { $divide: ["$items.sgstRate", 100] }] },
                                { $multiply: ["$items.amount", { $divide: ["$items.igstRate", 100] }] },
                            ],
                        },
                    },
                    avgInvoiceValue: { $avg: "$items.amount" },
                },
            },
        ]);

        const summary = summaryAgg[0] || {
            totalInvoices: [],
            totalAmount: 0,
            totalWithTax: 0,
            totalTax: 0,
            avgInvoiceValue: 0,
        };

        res.status(200).json({
            success: true,
            data: {
                period,
                dateFormat,
                summary: {
                    totalInvoices: summary.totalInvoices?.length || 0,
                    totalAmount: Math.round(summary.totalAmount * 100) / 100,
                    totalWithTax: Math.round(summary.totalWithTax * 100) / 100,
                    totalTax: Math.round(summary.totalTax * 100) / 100,
                    avgInvoiceValue: Math.round(summary.avgInvoiceValue * 100) / 100,
                    currency: "INR",
                },
                chart: {
                    revenueOverTime,
                },
                distribution: {
                    byBuyer: revenueByBuyer,
                    byState: revenueByState,
                },
                recent: recentWithTotals,
            },
        });
    } catch (err) {
        next(err);
    }
};

// ==================== CONTENT ANALYTICS ====================

// GET /api/dashboard/content/analytics
export const getContentAnalytics = async (req, res, next) => {
    try {
        // Get all content counts with details
        const [
            heroSlides,
            stats,
            aboutItems,
            videos,
            aboutUsHeroes,
            aboutUsAreas,
            vmItems,
            ourWorkProjects,
        ] = await Promise.all([
            Hero.find().select("title order createdAt").sort({ order: 1 }).lean(),
            Stat.find().select("label number icon order").sort({ order: 1 }).lean(),
            About.find().select("title order createdAt").sort({ order: 1 }).lean(),
            AboutVideo.find().select("videoTitle order createdAt").sort({ order: 1 }).lean(),
            AboutUsHero.find().select("title order createdAt").sort({ order: 1 }).lean(),
            AboutUsArea.find().select("title order createdAt").sort({ order: 1 }).lean(),
            VisionMissionItem.find().select("type title order createdAt").sort({ type: 1, order: 1 }).lean(),
            OurWork.find().select("title order createdAt").sort({ order: 1 }).lean(),
        ]);

        // Group VM items by type
        const vmByType = vmItems.reduce((acc, item) => {
            const type = item.type || "other";
            if (!acc[type]) acc[type] = [];
            acc[type].push(item);
            return acc;
        }, {});

        // Content created over time (last 12 months)
        const dates = getDateRanges();

        const contentOverTime = await Promise.all([
            OurWork.aggregate([
                { $match: { createdAt: { $gte: dates.last12Months } } },
                {
                    $group: {
                        _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
                        count: { $sum: 1 },
                    },
                },
                { $sort: { _id: 1 } },
            ]),
            Hero.aggregate([
                { $match: { createdAt: { $gte: dates.last12Months } } },
                {
                    $group: {
                        _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
                        count: { $sum: 1 },
                    },
                },
                { $sort: { _id: 1 } },
            ]),
        ]);

        res.status(200).json({
            success: true,
            data: {
                summary: {
                    totalContent:
                        heroSlides.length +
                        stats.length +
                        aboutItems.length +
                        videos.length +
                        aboutUsHeroes.length +
                        aboutUsAreas.length +
                        vmItems.length +
                        ourWorkProjects.length,
                    home: {
                        heroSlides: heroSlides.length,
                        stats: stats.length,
                        aboutItems: aboutItems.length,
                        videos: videos.length,
                    },
                    aboutUs: {
                        heroImages: aboutUsHeroes.length,
                        areas: aboutUsAreas.length,
                    },
                    visionMission: {
                        total: vmItems.length,
                        byType: Object.fromEntries(
                            Object.entries(vmByType).map(([type, items]) => [type, items.length])
                        ),
                    },
                    ourWork: {
                        projects: ourWorkProjects.length,
                    },
                },
                details: {
                    home: {
                        heroSlides: heroSlides.map((h) => ({ id: h._id, title: h.title, order: h.order })),
                        stats: stats.map((s) => ({ id: s._id, label: s.label, number: s.number, icon: s.icon })),
                        aboutItems: aboutItems.map((a) => ({ id: a._id, title: a.title, order: a.order })),
                        videos: videos.map((v) => ({ id: v._id, title: v.videoTitle, order: v.order })),
                    },
                    aboutUs: {
                        heroImages: aboutUsHeroes.map((h) => ({ id: h._id, title: h.title, order: h.order })),
                        areas: aboutUsAreas.map((a) => ({ id: a._id, title: a.title, order: a.order })),
                    },
                    visionMission: {
                        byType: vmByType,
                    },
                    ourWork: {
                        projects: ourWorkProjects.map((p) => ({ id: p._id, title: p.title, order: p.order })),
                    },
                },
                chart: {
                    projectsOverTime: contentOverTime[0].map((item) => ({
                        date: item._id,
                        projects: item.count,
                    })),
                    heroSlidesOverTime: contentOverTime[1].map((item) => ({
                        date: item._id,
                        slides: item.count,
                    })),
                },
            },
        });
    } catch (err) {
        next(err);
    }
};

// ==================== QUICK COUNTS ENDPOINT ====================

// GET /api/dashboard/counts - Simple counts only (lightweight)
export const getQuickCounts = async (req, res, next) => {
    try {
        const [
            inquiries,
            newInquiries,
            invoices,
            projects,
            heroSlides,
            stats,
            aboutItems,
            videos,
            aboutUsHeroes,
            aboutUsAreas,
            vmItems,
            users,
        ] = await Promise.all([
            Inquiry.countDocuments(),
            Inquiry.countDocuments({ status: "New" }),
            Invoice.countDocuments(),
            OurWork.countDocuments(),
            Hero.countDocuments(),
            Stat.countDocuments(),
            About.countDocuments(),
            AboutVideo.countDocuments(),
            AboutUsHero.countDocuments(),
            AboutUsArea.countDocuments(),
            VisionMissionItem.countDocuments(),
            User.countDocuments(),
        ]);

        res.status(200).json({
            success: true,
            data: {
                inquiries: { total: inquiries, new: newInquiries },
                invoices,
                projects,
                content: {
                    heroSlides,
                    stats,
                    aboutItems,
                    videos,
                    aboutUsHeroes,
                    aboutUsAreas,
                    vmItems,
                },
                users,
                timestamp: new Date().toISOString(),
            },
        });
    } catch (err) {
        next(err);
    }
};

// ==================== RECENT ACTIVITY ====================

// GET /api/dashboard/activity - Recent activity across all modules
export const getRecentActivity = async (req, res, next) => {
    try {
        const { limit = 10 } = req.query;
        const limitNum = Math.min(Math.max(parseInt(limit) || 10, 1), 50);

        // Get recent items from each module
        const [
            recentInquiries,
            recentInvoices,
            recentProjects,
        ] = await Promise.all([
            Inquiry.find()
                .sort({ createdAt: -1 })
                .limit(limitNum)
                .select("name email subject status createdAt")
                .lean(),
            Invoice.find()
                .sort({ createdAt: -1 })
                .limit(limitNum)
                .select("invoiceNo buyerName invoiceDate createdAt")
                .lean(),
            OurWork.find()
                .sort({ createdAt: -1 })
                .limit(limitNum)
                .select("title createdAt updatedAt")
                .lean(),
        ]);

        // Combine and sort by date
        const activities = [
            ...recentInquiries.map((item) => ({
                id: item._id,
                type: "inquiry",
                title: `New inquiry from ${item.name}`,
                subtitle: item.subject,
                status: item.status,
                timestamp: item.createdAt,
            })),
            ...recentInvoices.map((item) => ({
                id: item._id,
                type: "invoice",
                title: `Invoice ${item.invoiceNo}`,
                subtitle: `Created for ${item.buyerName}`,
                timestamp: item.createdAt,
            })),
            ...recentProjects.map((item) => ({
                id: item._id,
                type: "project",
                title: `Project: ${item.title}`,
                subtitle: item.updatedAt > item.createdAt ? "Updated" : "Created",
                timestamp: item.updatedAt || item.createdAt,
            })),
        ]
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, limitNum);

        res.status(200).json({
            success: true,
            data: {
                activities,
                count: activities.length,
            },
        });
    } catch (err) {
        next(err);
    }
};