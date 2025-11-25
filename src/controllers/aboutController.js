// src/controllers/aboutController.js
import About from "../models/About.js";
import { getImagePublicPath } from "../middlewares/uploadMiddleware.js";

const toBool = (val, fallback = false) => {
    if (typeof val === "boolean") return val;
    if (typeof val === "number") return val === 1;
    if (typeof val === "string") return ["1", "true", "yes", "on"].includes(val.toLowerCase());
    return fallback;
};

// GET all (public)
export const getAllAbouts = async (req, res, next) => {
    try {
        const items = await About.find().sort({ order: 1, createdAt: 1 });
        res.status(200).json(items);
    } catch (err) {
        next(err);
    }
};

// GET one by id (public)
export const getAboutById = async (req, res, next) => {
    try {
        const item = await About.findById(req.params.id);
        if (!item) {
            res.status(404);
            throw new Error("About item not found");
        }
        res.status(200).json(item);
    } catch (err) {
        next(err);
    }
};

// CREATE one (admin)
export const createAbout = async (req, res, next) => {
    try {
        const {
            title,
            description,
            mainImage: mainImageUrlFromBody,
            useUpload,
            imageToggle, // alias for useUpload (1/0)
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

        let mainImage = "";

        if (finalUseUpload) {
            if (!req.file?.filename) {
                res.status(400);
                throw new Error("Image file is required when useUpload=1. Send file in field 'mainImage'.");
            }
            mainImage = getImagePublicPath(req.file.filename); // e.g., /uploads/images/xxx.png
        } else {
            if (!mainImageUrlFromBody || String(mainImageUrlFromBody).trim() === "") {
                res.status(400);
                throw new Error("mainImage (URL) is required when useUpload=0.");
            }
            mainImage = String(mainImageUrlFromBody).trim();
        }

        const item = await About.create({
            title: String(title).trim(),
            description: description ?? "",
            mainImage,
            useUpload: finalUseUpload,
            order: order !== undefined ? Number(order) : 0,
        });

        res.status(201).json({ message: "About item created successfully.", item });
    } catch (err) {
        next(err);
    }
};

// UPDATE one (admin)
export const updateAbout = async (req, res, next) => {
    try {
        const { id } = req.params;
        const {
            title,
            description,
            mainImage: mainImageUrlFromBody,
            useUpload,
            imageToggle,
            order,
        } = req.body;

        const item = await About.findById(id);
        if (!item) {
            res.status(404);
            throw new Error("About item not found");
        }

        // Update simple fields if provided
        if (title !== undefined) item.title = title;
        if (description !== undefined) item.description = description;
        if (order !== undefined) item.order = Number(order);

        // Determine toggle, with fallback to existing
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
            // Upload flow
            if (req.file?.filename) {
                item.mainImage = getImagePublicPath(req.file.filename);
            } else if (!item.mainImage) {
                res.status(400);
                throw new Error("Image file is required when useUpload=1. Send file in field 'mainImage'.");
            }
        } else {
            // URL flow
            if (mainImageUrlFromBody !== undefined && mainImageUrlFromBody !== null) {
                const trimmed = String(mainImageUrlFromBody).trim();
                if (trimmed === "") {
                    res.status(400);
                    throw new Error("mainImage (URL) cannot be empty when useUpload=0.");
                }
                item.mainImage = trimmed;
            } else if (!item.mainImage) {
                res.status(400);
                throw new Error("mainImage (URL) is required when useUpload=0.");
            }
        }

        await item.save();
        res.status(200).json({ message: "About item updated successfully.", item });
    } catch (err) {
        next(err);
    }
};

// DELETE one (admin)
export const deleteAbout = async (req, res, next) => {
    try {
        const { id } = req.params;
        const item = await About.findByIdAndDelete(id);
        if (!item) {
            res.status(404);
            throw new Error("About item not found");
        }
        res.status(200).json({ message: "About item deleted successfully." });
    } catch (err) {
        next(err);
    }
};

// DELETE all (admin) - optional reset
export const deleteAllAbouts = async (req, res, next) => {
    try {
        const result = await About.deleteMany({});
        res
            .status(200)
            .json({ message: "All about items deleted.", deletedCount: result.deletedCount });
    } catch (err) {
        next(err);
    }
};