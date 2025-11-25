// src/models/AboutUsArea.js
import mongoose from "mongoose";

const aboutUsAreaSchema = new mongoose.Schema(
    {
        title: { type: String, required: [true, "Title is required"], trim: true },
        description: { type: String, trim: true, default: "" },
        imageUrl: { type: String, trim: true, default: "" },
        useUpload: { type: Boolean, default: false },
        order: { type: Number, default: 0 },
    },
    { timestamps: true }
);

const AboutUsArea = mongoose.model("AboutUsArea", aboutUsAreaSchema);
export default AboutUsArea;