// src/models/AboutUsAbout.js
import mongoose from "mongoose";

const aboutUsAboutSchema = new mongoose.Schema(
    {
        title: { type: String, trim: true, default: "About Us" },
        description: { type: String, trim: true, default: "" },
        imageUrl: { type: String, trim: true, default: "" },
        useUpload: { type: Boolean, default: false },
    },
    { timestamps: true }
);

// Singleton helper: ensure one doc exists
aboutUsAboutSchema.statics.getSingleton = async function () {
    let doc = await this.findOne();
    if (!doc) doc = await this.create({});
    return doc;
};

const AboutUsAbout = mongoose.model("AboutUsAbout", aboutUsAboutSchema);
export default AboutUsAbout;