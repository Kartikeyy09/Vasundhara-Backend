// src/models/OurWork.js
import mongoose from "mongoose";

const solutionsImageSchema = new mongoose.Schema(
    {
        imageUrl: { type: String, trim: true, required: true }, // device upload only
        order: { type: Number, default: 0 },
    },
    { _id: true, timestamps: false }
);

const galleryImageSchema = new mongoose.Schema(
    {
        imageUrl: { type: String, trim: true, required: true }, // device upload only
        order: { type: Number, default: 0 },
    },
    { _id: true, timestamps: false }
);

// Force solutions to be an object with defaults
const solutionsBlockSchema = new mongoose.Schema(
    {
        title: { type: String, trim: true, default: "" },
        description: { type: String, trim: true, default: "" },
        images: { type: [solutionsImageSchema], default: [] },
    },
    { _id: false, timestamps: false }
);

const ourWorkSchema = new mongoose.Schema(
    {
        // Card/Listing (create first)
        title: { type: String, required: [true, "Title is required"], trim: true },
        coverImageUrl: { type: String, trim: true, default: "" },
        coverUseUpload: { type: Boolean, default: false },

        // 1) Hero section (single image, toggle allowed)
        heroTitle: { type: String, trim: true, default: "" },
        heroImageUrl: { type: String, trim: true, default: "" },
        heroUseUpload: { type: Boolean, default: false },

        // 2) Why section
        whyTitle: { type: String, trim: true, default: "" },
        whyDescription: { type: String, trim: true, default: "" },

        // 3) What We Do (single image, toggle allowed)
        whatTitle: { type: String, trim: true, default: "" },
        whatDescription: { type: String, trim: true, default: "" },
        whatImageUrl: { type: String, trim: true, default: "" },
        whatUseUpload: { type: Boolean, default: false },

        // 4) Sustainable Solutions (single title/description + 1-4 images, device uploads only)
        solutions: { type: solutionsBlockSchema, default: () => ({}) },

        // 5) Image Gallery (3-6 images, device uploads only)
        gallery: { type: [galleryImageSchema], default: [] },

        order: { type: Number, default: 0 },
    },
    { timestamps: true }
);

// Ensure correct shape before saving (covers legacy docs)
ourWorkSchema.pre("save", function (next) {
    if (!this.solutions || Array.isArray(this.solutions)) {
        this.solutions = { title: "", description: "", images: [] };
    }
    if (!Array.isArray(this.solutions.images)) {
        this.solutions.images = [];
    }
    next();
});

ourWorkSchema.set("toJSON", {
    virtuals: true,
    versionKey: false,
    transform: function (doc, ret) {
        ret.id = ret._id;
        delete ret._id;
    },
});

const OurWork = mongoose.model("OurWork", ourWorkSchema);
export default OurWork;