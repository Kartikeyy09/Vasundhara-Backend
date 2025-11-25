// src/controllers/aboutUsAboutController.js
import AboutUsAbout from "../models/AboutUsAbout.js";
import { getImagePublicPath } from "../middlewares/uploadMiddleware.js";

const toBool = (val, fallback = false) => {
    if (typeof val === "boolean") return val;
    if (typeof val === "number") return val === 1;
    if (typeof val === "string") return ["1", "true", "yes", "on"].includes(val.toLowerCase());
    return fallback;
};

// GET singleton (public)
export const getAboutUsAbout = async (req, res, next) => {
    try {
        const about = await AboutUsAbout.getSingleton();
        res.status(200).json(about);
    } catch (err) {
        next(err);
    }
};

// UPSErT singleton (admin)
export const upsertAboutUsAbout = async (req, res, next) => {
    try {
        const { title, description, imageUrl, useUpload, imageToggle } = req.body;

        const about = await AboutUsAbout.getSingleton();

        if (title !== undefined) about.title = title;
        if (description !== undefined) about.description = description;

        const finalUseUpload =
            useUpload !== undefined
                ? toBool(useUpload)
                : imageToggle !== undefined
                    ? toBool(imageToggle)
                    : req.file
                        ? true
                        : about.useUpload;

        about.useUpload = finalUseUpload;

        if (finalUseUpload) {
            if (req.file?.filename) {
                about.imageUrl = getImagePublicPath(req.file.filename);
            } else if (!about.imageUrl) {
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
                about.imageUrl = trimmed;
            } else if (!about.imageUrl) {
                res.status(400);
                throw new Error("imageUrl is required when useUpload=0.");
            }
        }

        await about.save();
        res.status(200).json({ message: "About Us (about section) updated.", about });
    } catch (err) {
        next(err);
    }
};

// RESET singleton (admin)
export const resetAboutUsAbout = async (req, res, next) => {
    try {
        await AboutUsAbout.deleteMany({});
        res.status(200).json({ message: "About Us (about section) reset." });
    } catch (err) {
        next(err);
    }
};