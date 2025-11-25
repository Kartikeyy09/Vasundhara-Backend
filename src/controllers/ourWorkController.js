// src/controllers/ourWorkController.js
import OurWork from "../models/OurWork.js";
import { getImagePublicPath } from "../middlewares/uploadMiddleware.js";

const toBool = (val, fallback = false) => {
    if (typeof val === "boolean") return val;
    if (typeof val === "number") return val === 1;
    if (typeof val === "string") return ["1", "true", "yes", "on"].includes(val.toLowerCase());
    return fallback;
};

// GET: summary list (title + cover image)
export const getOurWorkSummary = async (req, res, next) => {
    try {
        const items = await OurWork.find()
            .sort({ order: 1, createdAt: 1 })
            .select("title coverImageUrl");
        res.status(200).json(items);
    } catch (err) {
        next(err);
    }
};

// GET: full list
export const getAllOurWork = async (req, res, next) => {
    try {
        const items = await OurWork.find().sort({ order: 1, createdAt: 1 });
        res.status(200).json(items);
    } catch (err) {
        next(err);
    }
};

// GET: full by id
export const getOurWorkById = async (req, res, next) => {
    try {
        const item = await OurWork.findById(req.params.id);
        if (!item) {
            res.status(404);
            throw new Error("Our Work entry not found");
        }
        res.status(200).json(item);
    } catch (err) {
        next(err);
    }
};

// POST: create base (title + cover image or URL) — single image supports toggle
export const createOurWork = async (req, res, next) => {
    try {
        const { title, coverImageUrl, coverUseUpload, coverToggle, order } = req.body;

        if (!title || String(title).trim() === "") {
            res.status(400);
            throw new Error("Title is required");
        }

        const finalCoverUseUpload =
            coverUseUpload !== undefined
                ? toBool(coverUseUpload)
                : coverToggle !== undefined
                    ? toBool(coverToggle)
                    : !!req.file;

        let finalCoverUrl = "";

        if (finalCoverUseUpload) {
            if (!req.file?.filename) {
                res.status(400);
                throw new Error("Cover image file is required when coverUseUpload=1. Field name: 'coverImage'.");
            }
            finalCoverUrl = getImagePublicPath(req.file.filename);
        } else {
            const rawUrl = coverImageUrl || req.body.imageUrl;
            if (!rawUrl || String(rawUrl).trim() === "") {
                res.status(400);
                throw new Error("coverImageUrl is required when coverUseUpload=0.");
            }
            finalCoverUrl = String(rawUrl).trim();
        }

        const created = await OurWork.create({
            title: String(title).trim(),
            coverImageUrl: finalCoverUrl,
            coverUseUpload: finalCoverUseUpload,
            order: order !== undefined ? Number(order) : 0,
        });

        res.status(201).json({ message: "Our Work created successfully.", item: created });
    } catch (err) {
        next(err);
    }
};

// PUT: update full entry (all sections)
export const updateOurWork = async (req, res, next) => {
    try {
        const { id } = req.params;
        const doc = await OurWork.findById(id);
        if (!doc) {
            res.status(404);
            throw new Error("Our Work entry not found");
        }

        // Normalize solutions shape (in case legacy docs had an array)
        if (!doc.solutions || Array.isArray(doc.solutions)) {
            doc.solutions = { title: "", description: "", images: [] };
        }
        if (!Array.isArray(doc.solutions.images)) {
            doc.solutions.images = [];
        }

        // Simple fields
        if (req.body.title !== undefined) doc.title = req.body.title;
        if (req.body.order !== undefined) doc.order = Number(req.body.order);

        // --- Cover image (single, toggle) ---
        {
            const finalUseUpload =
                req.body.coverUseUpload !== undefined
                    ? toBool(req.body.coverUseUpload)
                    : req.body.coverToggle !== undefined
                        ? toBool(req.body.coverToggle)
                        : req.files?.coverImage?.length
                            ? true
                            : doc.coverUseUpload;

            doc.coverUseUpload = finalUseUpload;

            if (finalUseUpload) {
                const f = req.files?.coverImage?.[0];
                if (f?.filename) doc.coverImageUrl = getImagePublicPath(f.filename);
            } else {
                if (req.body.coverImageUrl !== undefined && req.body.coverImageUrl !== null) {
                    const trimmed = String(req.body.coverImageUrl).trim();
                    if (trimmed === "") {
                        res.status(400);
                        throw new Error("coverImageUrl cannot be empty when coverUseUpload=0.");
                    }
                    doc.coverImageUrl = trimmed;
                }
            }
        }

        // --- 1) Hero section (single, toggle) ---
        if (req.body.heroTitle !== undefined) doc.heroTitle = req.body.heroTitle;

        {
            const finalUseUpload =
                req.body.heroUseUpload !== undefined
                    ? toBool(req.body.heroUseUpload)
                    : req.body.heroToggle !== undefined
                        ? toBool(req.body.heroToggle)
                        : req.files?.heroImage?.length
                            ? true
                            : doc.heroUseUpload;

            doc.heroUseUpload = finalUseUpload;

            if (finalUseUpload) {
                const f = req.files?.heroImage?.[0];
                if (f?.filename) doc.heroImageUrl = getImagePublicPath(f.filename);
            } else {
                if (req.body.heroImageUrl !== undefined && req.body.heroImageUrl !== null) {
                    const trimmed = String(req.body.heroImageUrl).trim();
                    if (trimmed === "") {
                        res.status(400);
                        throw new Error("heroImageUrl cannot be empty when heroUseUpload=0.");
                    }
                    doc.heroImageUrl = trimmed;
                }
            }
        }

        // --- 2) Why section ---
        if (req.body.whyTitle !== undefined) doc.whyTitle = req.body.whyTitle;
        if (req.body.whyDescription !== undefined) doc.whyDescription = req.body.whyDescription;

        // --- 3) What We Do (single, toggle) ---
        if (req.body.whatTitle !== undefined) doc.whatTitle = req.body.whatTitle;
        if (req.body.whatDescription !== undefined) doc.whatDescription = req.body.whatDescription;

        {
            const finalUseUpload =
                req.body.whatUseUpload !== undefined
                    ? toBool(req.body.whatUseUpload)
                    : req.body.whatToggle !== undefined
                        ? toBool(req.body.whatToggle)
                        : req.files?.whatImage?.length
                            ? true
                            : doc.whatUseUpload;

            doc.whatUseUpload = finalUseUpload;

            if (finalUseUpload) {
                const f = req.files?.whatImage?.[0];
                if (f?.filename) doc.whatImageUrl = getImagePublicPath(f.filename);
            } else {
                if (req.body.whatImageUrl !== undefined && req.body.whatImageUrl !== null) {
                    const trimmed = String(req.body.whatImageUrl).trim();
                    if (trimmed === "") {
                        res.status(400);
                        throw new Error("whatImageUrl cannot be empty when whatUseUpload=0.");
                    }
                    doc.whatImageUrl = trimmed;
                }
            }
        }

        // --- 4) Sustainable Solutions (single title/description + 1-4 images, device uploads only) ---
        const solTitleTouched = req.body.solutionsTitle !== undefined;
        const solDescTouched = req.body.solutionsDescription !== undefined;

        if (!doc.solutions) doc.solutions = { title: "", description: "", images: [] };

        if (solTitleTouched) doc.solutions.title = req.body.solutionsTitle;
        if (solDescTouched) doc.solutions.description = req.body.solutionsDescription;

        const solFiles = req.files?.solutionsImages || [];
        if (solFiles.length > 0) {
            if (solFiles.length < 1 || solFiles.length > 4) {
                res.status(400);
                throw new Error("solutionsImages must contain between 1 and 4 files.");
            }
            doc.solutions.images = solFiles.map((f, idx) => ({
                imageUrl: getImagePublicPath(f.filename),
                order: idx,
            }));
        } else {
            const noImagesExist = !doc.solutions.images || doc.solutions.images.length === 0;
            const textTouched = solTitleTouched || solDescTouched;
            if (textTouched && noImagesExist) {
                res.status(400);
                throw new Error("At least 1 solutions image is required. Upload via 'solutionsImages' (1-4 files).");
            }
        }

        // --- 5) Image Gallery (3-6 images, device uploads only) ---
        const galleryFiles = req.files?.galleryImages || [];
        if (galleryFiles.length > 0) {
            if (galleryFiles.length < 3 || galleryFiles.length > 6) {
                res.status(400);
                throw new Error("galleryImages must contain between 3 and 6 files.");
            }
            doc.gallery = galleryFiles.map((f, idx) => ({
                imageUrl: getImagePublicPath(f.filename),
                order: idx,
            }));
        }

        await doc.save();
        res.status(200).json({ message: "Our Work updated successfully.", item: doc });
    } catch (err) {
        next(err);
    }
};

// DELETE: one
export const deleteOurWork = async (req, res, next) => {
    try {
        const item = await OurWork.findByIdAndDelete(req.params.id);
        if (!item) {
            res.status(404);
            throw new Error("Our Work entry not found");
        }
        res.status(200).json({ message: "Our Work deleted successfully." });
    } catch (err) {
        next(err);
    }
};

// DELETE: all (optional reset)
export const deleteAllOurWork = async (req, res, next) => {
    try {
        const result = await OurWork.deleteMany({});
        res.status(200).json({ message: "All Our Work entries deleted.", deletedCount: result.deletedCount });
    } catch (err) {
        next(err);
    }
};