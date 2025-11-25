// src/models/Stats.js
import mongoose from "mongoose";

const statSchema = new mongoose.Schema(
    {
        icon: { type: String, required: [true, "Icon is required"], trim: true },   // emoji/URL/class
        color: { type: String, required: [true, "Color is required"], trim: true },
        number: { type: Number, required: [true, "Number is required"] },
        label: { type: String, required: [true, "Label is required"], trim: true },
        order: { type: Number, default: 0 }, // optional: for sorting
    },
    { timestamps: true }
);

const Stat = mongoose.model("Stat", statSchema);
export default Stat;