// src/controllers/vmItemController.js
import VisionMissionItem from "../models/VisionMissionItem.js";
import { getImagePublicPath } from "../middlewares/uploadMiddleware.js";

const toBool = (val, fallback = false) => {
    if (typeof val === "boolean") return val;
    if (typeof val === "number") return val === 1;
    if (typeof val === "string") return ["1", "true", "yes", "on"].includes(val.toLowerCase());
    return fallback;
};

// GET all (public) — optional filter by ?type=mission
export const listVmItems = async (req, res, next) => {
    try {
        const filter = {};
        if (req.query.type) {
            filter.type = String(req.query.type).toLowerCase().trim();
        }
        const items = await VisionMissionItem.find(filter).sort({ order: 1, createdAt: 1 });
        res.status(200).json(items);
    } catch (err) {
        next(err);
    }
};

// GET one by ID (public)
export const getVmItemById = async (req, res, next) => {
    try {
        const item = await VisionMissionItem.findById(req.params.id);
        if (!item) {
            res.status(404);
            throw new Error("Vision/Mission item not found");
        }
        res.status(200).json(item);
    } catch (err) {
        next(err);
    }
};

// CREATE one (admin)
export const createVmItem = async (req, res, next) => {
    try {
        const { type, title, description, imageUrl, useUpload, imageToggle, order } = req.body;

        if (!type || String(type).trim() === "") {
            res.status(400);
            throw new Error("Type is required (e.g., mission, vision, goal, values)");
        }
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
                throw new Error("Image file is required when useUpload=1. Field name: 'image'.");
            }
            finalImageUrl = getImagePublicPath(req.file.filename);
        } else {
            if (imageUrl && String(imageUrl).trim() !== "") {
                finalImageUrl = String(imageUrl).trim();
            } else {
                finalImageUrl = ""; // optional image
            }
        }

        const item = await VisionMissionItem.create({
            type: String(type).toLowerCase().trim(),
            title: String(title).trim(),
            description: description ?? "",
            imageUrl: finalImageUrl,
            useUpload: finalUseUpload,
            order: order !== undefined ? Number(order) : 0,
        });

        res.status(201).json({ message: "Vision/Mission item created.", item });
    } catch (err) {
        next(err);
    }
};

// UPDATE one (admin)
export const updateVmItem = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { type, title, description, imageUrl, useUpload, imageToggle, order } = req.body;

        const item = await VisionMissionItem.findById(id);
        if (!item) {
            res.status(404);
            throw new Error("Vision/Mission item not found");
        }

        if (type !== undefined) item.type = String(type).toLowerCase().trim();
        if (title !== undefined) item.title = title;
        if (description !== undefined) item.description = description;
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
            } else {
                // keep existing imageUrl if present; not mandatory to re-upload
            }
        } else {
            if (imageUrl !== undefined && imageUrl !== null) {
                item.imageUrl = String(imageUrl).trim();
            }
            // image can remain empty if you want; no hard requirement
        }

        await item.save();
        res.status(200).json({ message: "Vision/Mission item updated.", item });
    } catch (err) {
        next(err);
    }
};

// DELETE one (admin)
export const deleteVmItem = async (req, res, next) => {
    try {
        const { id } = req.params;
        const item = await VisionMissionItem.findByIdAndDelete(id);
        if (!item) {
            res.status(404);
            throw new Error("Vision/Mission item not found");
        }
        res.status(200).json({ message: "Vision/Mission item deleted." });
    } catch (err) {
        next(err);
    }
};

// DELETE all (admin) - optional reset
export const deleteAllVmItems = async (req, res, next) => {
    try {
        const result = await VisionMissionItem.deleteMany({});
        res.status(200).json({ message: "All Vision/Mission items deleted.", deletedCount: result.deletedCount });
    } catch (err) {
        next(err);
    }
};