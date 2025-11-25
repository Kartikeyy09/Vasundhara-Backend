// src/models/AboutVideo.js
import mongoose from "mongoose";

const aboutVideoSchema = new mongoose.Schema(
    {
        videoTitle: { type: String, required: [true, "Video title is required"], trim: true },
        videoDescription: { type: String, trim: true, default: "" },
        videoUrl: { type: String, required: [true, "Video URL is required"], trim: true }, // YouTube link
        embedUrl: { type: String, trim: true, default: "" }, // computed for YouTube
        order: { type: Number, default: 0 }, // for sorting on the frontend
    },
    { timestamps: true }
);

const AboutVideo = mongoose.model("AboutVideo", aboutVideoSchema);
export default AboutVideo;