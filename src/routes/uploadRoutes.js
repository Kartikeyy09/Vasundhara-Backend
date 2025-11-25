// src/routes/uploadRoutes.js (optional test route)
import express from "express";
import uploadImage, {
    getImageAbsoluteUrl,
    getImagePublicPath,
    multerErrorHandler,
} from "../middlewares/uploadMiddleware.js";

const router = express.Router();

router.post(
    "/image",
    uploadImage.single("image"), // form field name = "image"
    (req, res) => {
        if (!req.file) {
            return res.status(400).json({ message: "No file uploaded" });
        }
        const filename = req.file.filename;
        res.status(201).json({
            message: "Uploaded",
            filename,
            url: getImageAbsoluteUrl(req, filename), // absolute URL for frontend
            path: getImagePublicPath(filename),      // relative path (if you prefer)
        });
    }
);

// Handle multer errors cleanly
router.use(multerErrorHandler);

export default router;