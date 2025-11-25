// src/models/About.js
import mongoose from "mongoose";

const aboutSchema = new mongoose.Schema(
    {
        title: { type: String, required: [true, "Title is required"], trim: true },
        description: { type: String, trim: true, default: "" },
        mainImage: { type: String, trim: true, default: "" }, // path or external URL
        useUpload: { type: Boolean, default: false },         // true => upload file, false => use URL
        order: { type: Number, default: 0 },                  // optional, for sorting
    },
    { timestamps: true }
);

const About = mongoose.model("About", aboutSchema);
export default About;