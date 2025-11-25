// src/models/Hero.js
import mongoose from "mongoose";

const heroSchema = new mongoose.Schema(
    {
        title: { type: String, required: [true, "Title is required"], trim: true },
        subtitle: { type: String, trim: true, default: "" },
        imageUrl: { type: String, trim: true, default: "" }, // uploaded path or external URL
        useUpload: { type: Boolean, default: false },        // true => upload file, false => use URL
        autoplay: { type: Boolean, default: false },
        duration: { type: Number, default: 0 },              // seconds
        order: { type: Number, default: 0 },                 // for slider ordering
    },
    { timestamps: true }
);

const Hero = mongoose.model("Hero", heroSchema);
export default Hero;