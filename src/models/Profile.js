// src/models/Profile.js
import mongoose from "mongoose";

const profileSchema = new mongoose.Schema(
    {
        // Profile Picture
        profilePicture: { type: String, trim: true, default: "" },
        useUpload: { type: Boolean, default: false }, // true => upload file, false => use URL

        // Organization Details
        ngoName: {
            type: String,
            required: [true, "NGO Name is required"],
            trim: true
        },
        description: {
            type: String,
            trim: true,
            default: "",
            maxlength: [5000, "Description cannot exceed 5000 characters"]
        },
        mobileNo: {
            type: String,
            required: [true, "Mobile number is required"],
            trim: true,
            validate: {
                validator: function (v) {
                    // Allow digits, +, spaces, dashes
                    return /^[\d\s\-\+]+$/.test(v);
                },
                message: props => `${props.value} is not a valid mobile number. Only digits, +, spaces, and dashes are allowed.`
            }
        },
        email: {
            type: String,
            trim: true,
            lowercase: true,
            default: "",
            validate: {
                validator: function (v) {
                    if (!v || v === "") return true; // Optional field
                    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
                },
                message: props => `${props.value} is not a valid email address.`
            }
        },
        website: {
            type: String,
            trim: true,
            default: "",
            validate: {
                validator: function (v) {
                    if (!v || v === "") return true; // Optional field
                    return /^https?:\/\/.+/.test(v);
                },
                message: props => `${props.value} is not a valid URL. Must start with http:// or https://`
            }
        },
        address: {
            type: String,
            trim: true,
            default: ""
        },
        addressMap: {
            type: String,
            trim: true,
            default: ""
        },

        // Social Media Links (optional bonus)
        socialLinks: {
            facebook: { type: String, trim: true, default: "" },
            twitter: { type: String, trim: true, default: "" },
            instagram: { type: String, trim: true, default: "" },
            linkedin: { type: String, trim: true, default: "" },
            youtube: { type: String, trim: true, default: "" },
        },
    },
    { timestamps: true }
);

// Singleton helper: ensure only one profile doc exists
profileSchema.statics.getSingleton = async function () {
    let doc = await this.findOne();
    if (!doc) {
        doc = await this.create({
            ngoName: "Your NGO Name",
            mobileNo: "+91 00000 00000",
        });
    }
    return doc;
};

// Clean JSON output
profileSchema.set("toJSON", {
    virtuals: true,
    versionKey: false,
    transform: function (doc, ret) {
        ret.id = ret._id;
        delete ret._id;
    },
});

const Profile = mongoose.model("Profile", profileSchema);
export default Profile;