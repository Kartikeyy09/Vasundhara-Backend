// src/controllers/vmHeroController.js
import VisionMissionHero from "../models/VisionMissionHero.js";
import { getImagePublicPath } from "../middlewares/uploadMiddleware.js";

const toBool = (val, fallback = false) => {
    if (typeof val === "boolean") return val;
    if (typeof val === "number") return val === 1;
    if (typeof val === "string") return ["1", "true", "yes", "on"].includes(val.toLowerCase());
    return fallback;
};

// GET singleton (public)
export const getVmHero = async (req, res, next) => {
    try {
        const hero = await VisionMissionHero.getSingleton();
        res.status(200).json(hero);
    } catch (err) {
        next(err);
    }
};

// POST/PUT upsert singleton (admin)
export const upsertVmHero = async (req, res, next) => {
    try {
        const { title, description, imageUrl, useUpload, imageToggle } = req.body;

        const hero = await VisionMissionHero.getSingleton();

        if (title !== undefined) hero.title = title;
        if (description !== undefined) hero.description = description;

        const finalUseUpload =
            useUpload !== undefined
                ? toBool(useUpload)
                : imageToggle !== undefined
                    ? toBool(imageToggle)
                    : req.file
                        ? true
                        : hero.useUpload;

        hero.useUpload = finalUseUpload;

        if (finalUseUpload) {
            if (req.file?.filename) {
                hero.imageUrl = getImagePublicPath(req.file.filename);
            } else if (!hero.imageUrl) {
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
                hero.imageUrl = trimmed;
            } else if (!hero.imageUrl) {
                res.status(400);
                throw new Error("imageUrl is required when useUpload=0.");
            }
        }

        await hero.save();
        res.status(200).json({ message: "Vision & Mission hero updated.", hero });
    } catch (err) {
        next(err);
    }
};

// DELETE reset singleton (admin)
export const resetVmHero = async (req, res, next) => {
    try {
        await VisionMissionHero.deleteMany({});
        res.status(200).json({ message: "Vision & Mission hero reset." });
    } catch (err) {
        next(err);
    }
};