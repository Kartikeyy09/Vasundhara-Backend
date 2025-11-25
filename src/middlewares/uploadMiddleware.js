// src/middlewares/uploadMiddleware.js
import multer from "multer";
import fs from "fs";
import path from "path";

function ensureDir(dir) {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

const UPLOAD_DIR = process.env.UPLOAD_DIR
    ? path.resolve(process.env.UPLOAD_DIR)
    : path.resolve(process.cwd(), "public", "uploads");

ensureDir(UPLOAD_DIR);
const IMAGE_DIR = path.join(UPLOAD_DIR, "images");
ensureDir(IMAGE_DIR);

const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, IMAGE_DIR);
    },
    filename(req, file, cb) {
        const ext = path.extname(file.originalname).toLowerCase();
        const base = path.parse(file.originalname).name
            .replace(/[^a-z0-9-_]/gi, "-")
            .toLowerCase();
        const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, `${base}-${unique}${ext}`);
    },
});

const allowed = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/svg+xml",
    "image/jpg",
    "image/heic",
    "image/heif",
]);

function fileFilter(req, file, cb) {
    if (allowed.has(file.mimetype)) return cb(null, true);
    cb(new Error("Only image files are allowed"));
}

const maxSize = Number(process.env.UPLOAD_MAX_SIZE_MB || 5) * 1024 * 1024;

export const uploadImage = multer({
    storage,
    fileFilter,
    limits: { fileSize: maxSize },
});

export function getImagePublicPath(filename) {
    return `/uploads/images/${filename}`;
}

export function getBaseUrl(req) {
    if (process.env.PUBLIC_URL) return process.env.PUBLIC_URL.replace(/\/+$/, "");
    const proto = (req.headers["x-forwarded-proto"] || req.protocol || "http")
        .toString()
        .split(",")[0];
    const host = req.headers["x-forwarded-host"] || req.get("host");
    return `${proto}://${host}`;
}

export function getImageAbsoluteUrl(req, filename) {
    return `${getBaseUrl(req)}${getImagePublicPath(filename)}`;
}

export function multerErrorHandler(err, req, res, next) {
    if (err instanceof multer.MulterError) {
        return res.status(400).json({ message: err.message });
    }
    if (err) return res.status(400).json({ message: err.message });
    next();
}

export default uploadImage;