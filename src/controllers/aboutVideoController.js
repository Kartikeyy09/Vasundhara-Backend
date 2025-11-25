// src/controllers/aboutVideoController.js
import AboutVideo from "../models/AboutVideo.js";

// Extract YouTube video ID from various URL formats
function getYouTubeId(url) {
    try {
        const u = new URL(url);
        const host = u.hostname.replace("www.", "");
        if (host.includes("youtu.be")) {
            // https://youtu.be/VIDEO_ID
            return u.pathname.split("/").filter(Boolean)[0] || null;
        }
        if (host.includes("youtube.com") || host.includes("youtube-nocookie.com")) {
            // https://www.youtube.com/watch?v=VIDEO_ID
            if (u.searchParams.get("v")) return u.searchParams.get("v");
            // https://www.youtube.com/embed/VIDEO_ID or /shorts/VIDEO_ID
            const parts = u.pathname.split("/").filter(Boolean);
            const idx = parts.findIndex((p) => p === "embed" || p === "shorts" || p === "v");
            if (idx !== -1 && parts[idx + 1]) return parts[idx + 1];
        }
        return null;
    } catch {
        return null;
    }
}

function computeEmbedUrl(videoUrl) {
    const id = getYouTubeId(videoUrl);
    return id ? `https://www.youtube.com/embed/${id}` : "";
}

// GET all (public)
export const listAboutVideos = async (req, res, next) => {
    try {
        const items = await AboutVideo.find().sort({ order: 1, createdAt: 1 });
        res.status(200).json(items);
    } catch (err) {
        next(err); // pass to centralized error handler
    }
};

// GET one by ID (public)
export const getAboutVideoById = async (req, res, next) => {
    try {
        const item = await AboutVideo.findById(req.params.id);
        if (!item) {
            res.status(404);
            throw new Error("About video not found");
        }
        res.status(200).json(item);
    } catch (err) {
        next(err);
    }
};

// CREATE one (admin)
export const createAboutVideo = async (req, res, next) => {
    try {
        const { videoTitle, videoDescription, videoUrl, order } = req.body;

        if (!videoTitle || String(videoTitle).trim() === "") {
            res.status(400);
            throw new Error("Video title is required");
        }
        if (!videoUrl || String(videoUrl).trim() === "") {
            res.status(400);
            throw new Error("Video URL is required");
        }

        const cleanUrl = String(videoUrl).trim();
        const embedUrl = computeEmbedUrl(cleanUrl);

        const item = await AboutVideo.create({
            videoTitle: String(videoTitle).trim(),
            videoDescription: videoDescription ?? "",
            videoUrl: cleanUrl,
            embedUrl,
            order: order !== undefined ? Number(order) : 0,
        });

        res.status(201).json({ message: "About video created successfully.", item });
    } catch (err) {
        next(err);
    }
};

// UPDATE one (admin)
export const updateAboutVideo = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { videoTitle, videoDescription, videoUrl, order } = req.body;

        const item = await AboutVideo.findById(id);
        if (!item) {
            res.status(404);
            throw new Error("About video not found");
        }

        if (videoTitle !== undefined) item.videoTitle = String(videoTitle);
        if (videoDescription !== undefined) item.videoDescription = videoDescription;
        if (order !== undefined) item.order = Number(order);

        if (videoUrl !== undefined && videoUrl !== null) {
            const cleanUrl = String(videoUrl).trim();
            if (cleanUrl === "") {
                res.status(400);
                throw new Error("Video URL cannot be empty.");
            }
            item.videoUrl = cleanUrl;
            item.embedUrl = computeEmbedUrl(cleanUrl);
        }

        await item.save();
        res.status(200).json({ message: "About video updated successfully.", item });
    } catch (err) {
        next(err);
    }
};

// DELETE one (admin)
export const deleteAboutVideo = async (req, res, next) => {
    try {
        const { id } = req.params;
        const item = await AboutVideo.findByIdAndDelete(id);
        if (!item) {
            res.status(404);
            throw new Error("About video not found");
        }
        res.status(200).json({ message: "About video deleted successfully." });
    } catch (err) {
        next(err);
    }
};

// DELETE all (admin) - optional reset
export const deleteAllAboutVideos = async (req, res, next) => {
    try {
        const result = await AboutVideo.deleteMany({});
        res.status(200).json({ message: "All about videos deleted.", deletedCount: result.deletedCount });
    } catch (err) {
        next(err);
    }
};