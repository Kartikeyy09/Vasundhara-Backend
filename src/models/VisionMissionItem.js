// src/models/VisionMissionItem.js
import mongoose from "mongoose";

const vmItemSchema = new mongoose.Schema(
    {
        type: { type: String, required: [true, "Type is required"], trim: true, lowercase: true }, // e.g., mission, vision, goal, values
        title: { type: String, required: [true, "Title is required"], trim: true },
        description: { type: String, trim: true, default: "" },
        imageUrl: { type: String, trim: true, default: "" }, // uploaded path or external URL
        useUpload: { type: Boolean, default: false },        // true => upload file, false => use URL
        order: { type: Number, default: 0 },                 // for sorting
    },
    { timestamps: true }
);

vmItemSchema.index({ type: 1, order: 1, createdAt: 1 });

const VisionMissionItem = mongoose.model("VisionMissionItem", vmItemSchema);
export default VisionMissionItem;