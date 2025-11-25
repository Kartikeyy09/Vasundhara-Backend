// src/models/AboutUsHero.js
import mongoose from "mongoose";

const aboutUsHeroSchema = new mongoose.Schema(
    {
        title: { type: String, required: [true, "Image title is required"], trim: true },
        imageUrl: { type: String, trim: true, default: "" }, // uploaded path or external URL
        useUpload: { type: Boolean, default: false },        // true => upload file, false => use URL
        order: { type: Number, default: 0 },                 // for ordering in slider
    },
    { timestamps: true }
);

const AboutUsHero = mongoose.model("AboutUsHero", aboutUsHeroSchema);
export default AboutUsHero;