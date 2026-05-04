// src/app.js
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import authRoutes from "./routes/authRoutes.js";
import heroRoutes from "./routes/heroRoutes.js";
import statsRoutes from "./routes/statsRoutes.js";
import aboutRoutes from "./routes/aboutRoutes.js";
import aboutVideoRoutes from "./routes/aboutVideoRoutes.js";
import errorHandler from "./middlewares/errorHandler.js";
import aboutUsHeroRoutes from "./routes/aboutUsHeroRoutes.js";
import aboutUsAboutRoutes from "./routes/aboutUsAboutRoutes.js";
import aboutUsAreaRoutes from "./routes/aboutUsAreaRoutes.js";
import vmHeroRoutes from "./routes/vmHeroRoutes.js";
import vmItemRoutes from "./routes/vmItemRoutes.js";
import ourWorkRoutes from "./routes/ourWorkRoutes.js";
import invoiceRoutes from "./routes/invoiceRoutes.js";
import inquiryRoutes from "./routes/inquiryRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import galleryRoutes from "./routes/galleryRoutes.js";

dotenv.config();

const app = express();

// Trust reverse proxies (NGINX, etc.)
app.set("trust proxy", true);

// Disable caching for API responses
app.use((req, res, next) => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    next();
});

// CORS setup from .env
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

app.use(
    cors({
        origin(origin, callback) {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }
            return callback(new Error("Not allowed by CORS"));
        },
        credentials: true,
        allowedHeaders: ["Content-Type", "Authorization"],
        exposedHeaders: ["Authorization"],
    })
);

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

// Static folders
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use("/uploads", express.static(path.join(__dirname, "../public/uploads")));
app.use("/images", express.static(path.join(__dirname, "../public/images")));

app.get("/", (req, res) => {
    res.send("Vasundhara API is running");
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/home/hero", heroRoutes);
app.use("/api/home/stats", statsRoutes);
app.use("/api/home/about", aboutRoutes);
app.use("/api/home/video", aboutVideoRoutes);
app.use("/api/about-us/hero", aboutUsHeroRoutes);
app.use("/api/about-us/about", aboutUsAboutRoutes);
app.use("/api/about-us/areas", aboutUsAreaRoutes);
app.use("/api/vm/hero", vmHeroRoutes);
app.use("/api/vm/items", vmItemRoutes);
app.use("/api/our-work", ourWorkRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/inquiries", inquiryRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use("/api/gallery", galleryRoutes);
// Centralized error handler (must be last)
app.use(errorHandler);

export default app;