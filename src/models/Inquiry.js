// src/models/Inquiry.js
import mongoose from "mongoose";

const inquirySchema = new mongoose.Schema(
    {
        name: { type: String, required: [true, "Name is required"], trim: true },
        email: { type: String, required: [true, "Email is required"], trim: true },
        phone: { type: String, required: [true, "Phone is required"], trim: true },
        city: { type: String, trim: true, default: "" },
        organization: { type: String, trim: true, default: "" },
        subject: { type: String, trim: true, default: "New Contact Inquiry" },
        message: { type: String, required: [true, "Message is required"], trim: true },
        status: { type: String, enum: ["New", "Read"], default: "New" },
        receivedAt: { type: Date, default: Date.now },
    },
    { timestamps: true }
);

// Index to speed up admin listing
inquirySchema.index({ createdAt: -1 });

// Clean JSON
inquirySchema.set("toJSON", {
    virtuals: true,
    versionKey: false,
    transform: function (doc, ret) {
        ret.id = ret._id;
        delete ret._id;
    },
});

const Inquiry = mongoose.model("Inquiry", inquirySchema);
export default Inquiry;