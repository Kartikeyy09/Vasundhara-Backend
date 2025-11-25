// src/controllers/aboutUsHeroController.js
import AboutUsHero from "../models/AboutUsHero.js";
import { getImagePublicPath } from "../middlewares/uploadMiddleware.js";

const toBool = (val, fallback = false) => {
    if (typeof val === "boolean") return val;
    if (typeof val === "number") return val === 1;
    if (typeof val === "string") return ["1", "true", "yes", "on"].includes(val.toLowerCase());
    return fallback;
};

// GET all (public)
export const listAboutUsHeroes = async (req, res, next) => {
    try {
        const items = await AboutUsHero.find().sort({ order: 1, createdAt: 1 });
        res.status(200).json(items);
    } catch (err) {
        next(err);
    }
};

// GET one (public)
export const getAboutUsHeroById = async (req, res, next) => {
    try {
        const item = await AboutUsHero.findById(req.params.id);
        if (!item) {
            res.status(404);
            throw new Error("About Us hero image not found");
        }
        res.status(200).json(item);
    } catch (err) {
        next(err);
    }
};

// CREATE (admin)
export const createAboutUsHero = async (req, res, next) => {
    try {
        const { title, imageUrl, useUpload, imageToggle, order } = req.body;

        if (!title || String(title).trim() === "") {
            res.status(400);
            throw new Error("Image title is required");
        }

        const finalUseUpload =
            useUpload !== undefined
                ? toBool(useUpload)
                : imageToggle !== undefined
                    ? toBool(imageToggle)
                    : !!req.file;

        let finalImageUrl = "";

        if (finalUseUpload) {
            if (!req.file?.filename) {
                res.status(400);
                throw new Error("Image file is required when useUpload=1. Field name: 'image'.");
            }
            finalImageUrl = getImagePublicPath(req.file.filename);
        } else {
            if (!imageUrl || String(imageUrl).trim() === "") {
                res.status(400);
                throw new Error("imageUrl is required when useUpload=0.");
            }
            finalImageUrl = String(imageUrl).trim();
        }

        const item = await AboutUsHero.create({
            title: String(title).trim(),
            imageUrl: finalImageUrl,
            useUpload: finalUseUpload,
            order: order !== undefined ? Number(order) : 0,
        });

        res.status(201).json({ message: "About Us hero image created.", item });
    } catch (err) {
        next(err);
    }
};

// UPDATE (admin)
export const updateAboutUsHero = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { title, imageUrl, useUpload, imageToggle, order } = req.body;

        const item = await AboutUsHero.findById(id);
        if (!item) {
            res.status(404);
            throw new Error("About Us hero image not found");
        }

        if (title !== undefined) item.title = title;
        if (order !== undefined) item.order = Number(order);

        const finalUseUpload =
            useUpload !== undefined
                ? toBool(useUpload)
                : imageToggle !== undefined
                    ? toBool(imageToggle)
                    : req.file
                        ? true
                        : item.useUpload;

        item.useUpload = finalUseUpload;

        if (finalUseUpload) {
            if (req.file?.filename) {
                item.imageUrl = getImagePublicPath(req.file.filename);
            } else if (!item.imageUrl) {
                res.status(400);
                throw new Error("Image file is required when useUpload=1. Field name: 'image'.");
            }
        } else {
            if (imageUrl !== undefined && imageUrl !== null) {
                const trimmed = String(imageUrl).trim();
                if (trimmed === "") {
                    res.status(400);
                    throw new Error("imageUrl cannot be empty when useUpload=0.");
                }
                item.imageUrl = trimmed;
            } else if (!item.imageUrl) {
                res.status(400);
                throw new Error("imageUrl is required when useUpload=0.");
            }
        }

        await item.save();
        res.status(200).json({ message: "About Us hero image updated.", item });
    } catch (err) {
        next(err);
    }
};

// DELETE (admin)
export const deleteAboutUsHero = async (req, res, next) => {
    try {
        const { id } = req.params;
        const item = await AboutUsHero.findByIdAndDelete(id);
        if (!item) {
            res.status(404);
            throw new Error("About Us hero image not found");
        }
        res.status(200).json({ message: "About Us hero image deleted." });
    } catch (err) {
        next(err);
    }
};

// DELETE all (admin)
export const deleteAllAboutUsHeroes = async (req, res, next) => {
    try {
        const result = await AboutUsHero.deleteMany({});
        res.status(200).json({ message: "All About Us hero images deleted.", deletedCount: result.deletedCount });
    } catch (err) {
        next(err);
    }
};