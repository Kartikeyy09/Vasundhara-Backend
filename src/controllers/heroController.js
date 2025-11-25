// src/controllers/heroController.js
import Hero from "../models/Hero.js";
import { getImagePublicPath } from "../middlewares/uploadMiddleware.js";

const toBool = (val, fallback = false) => {
    if (typeof val === "boolean") return val;
    if (typeof val === "number") return val === 1;
    if (typeof val === "string") return ["1", "true", "yes", "on"].includes(val.toLowerCase());
    return fallback;
};

// GET all slides (public)
export const listHeroes = async (req, res, next) => {
    try {
        const items = await Hero.find().sort({ order: 1, createdAt: 1 });
        res.status(200).json(items);
    } catch (err) {
        next(err);
    }
};

// GET one slide by id (public)
export const getHeroById = async (req, res, next) => {
    try {
        const item = await Hero.findById(req.params.id);
        if (!item) {
            res.status(404);
            throw new Error("Hero slide not found");
        }
        res.status(200).json(item);
    } catch (err) {
        next(err);
    }
};

// CREATE one slide (admin)
export const createHero = async (req, res, next) => {
    try {
        const {
            title,
            subtitle,
            imageUrl: bodyImageUrl,
            useUpload,
            imageToggle, // alias for useUpload (1/0)
            autoplay,
            duration,
            order,
        } = req.body;

        if (!title || String(title).trim() === "") {
            res.status(400);
            throw new Error("Title is required");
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
                throw new Error("Image file is required when useUpload=1. Send file in field 'image'.");
            }
            finalImageUrl = getImagePublicPath(req.file.filename); // e.g., /uploads/images/xxx.png
        } else {
            if (!bodyImageUrl || String(bodyImageUrl).trim() === "") {
                res.status(400);
                throw new Error("imageUrl is required when useUpload=0.");
            }
            finalImageUrl = String(bodyImageUrl).trim();
        }

        const item = await Hero.create({
            title: String(title).trim(),
            subtitle: subtitle ?? "",
            imageUrl: finalImageUrl,
            useUpload: finalUseUpload,
            autoplay: autoplay !== undefined ? toBool(autoplay) : false,
            duration: duration !== undefined ? Number(duration) : 0,
            order: order !== undefined ? Number(order) : 0,
        });

        res.status(201).json({ message: "Hero slide created successfully.", item });
    } catch (err) {
        next(err);
    }
};

// UPDATE one slide (admin)
export const updateHero = async (req, res, next) => {
    try {
        const { id } = req.params;
        const {
            title,
            subtitle,
            imageUrl: bodyImageUrl,
            useUpload,
            imageToggle,
            autoplay,
            duration,
            order,
        } = req.body;

        const item = await Hero.findById(id);
        if (!item) {
            res.status(404);
            throw new Error("Hero slide not found");
        }

        // Update simple fields
        if (title !== undefined) item.title = title;
        if (subtitle !== undefined) item.subtitle = subtitle;
        if (autoplay !== undefined) item.autoplay = toBool(autoplay, item.autoplay);
        if (duration !== undefined) item.duration = Number(duration) || 0;
        if (order !== undefined) item.order = Number(order);

        // Determine toggle, fallback to existing if not provided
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
            // Upload mode
            if (req.file?.filename) {
                item.imageUrl = getImagePublicPath(req.file.filename);
            } else if (!item.imageUrl) {
                res.status(400);
                throw new Error("Image file is required when useUpload=1. Send file in field 'image'.");
            }
        } else {
            // URL mode
            if (bodyImageUrl !== undefined && bodyImageUrl !== null) {
                const trimmed = String(bodyImageUrl).trim();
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
        res.status(200).json({ message: "Hero slide updated successfully.", item });
    } catch (err) {
        next(err);
    }
};

// DELETE one slide (admin)
export const deleteHero = async (req, res, next) => {
    try {
        const { id } = req.params;
        const item = await Hero.findByIdAndDelete(id);
        if (!item) {
            res.status(404);
            throw new Error("Hero slide not found");
        }
        res.status(200).json({ message: "Hero slide deleted successfully." });
    } catch (err) {
        next(err);
    }
};

// DELETE all slides (admin) - optional reset
export const deleteAllHeroes = async (req, res, next) => {
    try {
        const result = await Hero.deleteMany({});
        res.status(200).json({ message: "All hero slides deleted.", deletedCount: result.deletedCount });
    } catch (err) {
        next(err);
    }
};