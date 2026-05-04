// src/models/VisionMissionHero.js
import mongoose from "mongoose";

const vmHeroSchema = new mongoose.Schema(
    {
        title: { type: String, trim: true, default: "Vision & Mission" },
        description: { type: String, trim: true, default: "" },
        imageUrl: { type: String, trim: true, default: "" }, // uploaded path or external URL
        useUpload: { type: Boolean, default: false }, 
            line1: { type: String, default: "We build" },
    line2: { type: String, default: "one promise" },

    highlight: { type: String, default: "tomorrow," }, // green italic
    gradient: { type: String, default: "at a time." }, // gradient text

    est: { type: String, default: "EST 2010" },

    // optional stats (for cards)
    stats: [
  {
    n: { type: String },
    l: { type: String },
  },
],



    // optional words (for marquee)
    words: [String],
       // true => upload file, false => use URL
    },
    { timestamps: true }
);

// Singleton helper
vmHeroSchema.statics.getSingleton = async function () {
    let doc = await this.findOne();
    if (!doc) doc = await this.create({}); // safe defaults
    return doc;
};

const VisionMissionHero = mongoose.model("VisionMissionHero", vmHeroSchema);
export default VisionMissionHero;