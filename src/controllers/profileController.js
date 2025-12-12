// src/controllers/profileController.js
import Profile from "../models/Profile.js";
import { getImagePublicPath } from "../middlewares/uploadMiddleware.js";

// Helper: convert various truthy values to boolean
const toBool = (val, fallback = false) => {
    if (typeof val === "boolean") return val;
    if (typeof val === "number") return val === 1;
    if (typeof val === "string") return ["1", "true", "yes", "on"].includes(val.toLowerCase());
    return fallback;
};

// GET Profile (Public - for displaying on website)
export const getProfile = async (req, res, next) => {
    try {
        const profile = await Profile.getSingleton();
        res.status(200).json({
            success: true,
            data: profile,
        });
    } catch (err) {
        next(err);
    }
};

// GET Profile for Admin (Admin only - same data but explicit admin route)
export const getProfileAdmin = async (req, res, next) => {
    try {
        const profile = await Profile.getSingleton();
        res.status(200).json({
            success: true,
            data: profile,
        });
    } catch (err) {
        next(err);
    }
};

// CREATE or UPDATE Profile (Admin only - Upsert)
export const upsertProfile = async (req, res, next) => {
    try {
        const {
            ngoName,
            description,
            mobileNo,
            email,
            website,
            address,
            addressMap,
            profilePicture: profilePictureUrl,
            useUpload,
            imageToggle, // alias for useUpload
            // Social links (optional)
            facebook,
            twitter,
            instagram,
            linkedin,
            youtube,
            socialLinks, // or as nested object
        } = req.body;

        // Get existing profile (singleton)
        const profile = await Profile.getSingleton();

        // Update basic fields if provided
        if (ngoName !== undefined && ngoName !== null) {
            const trimmed = String(ngoName).trim();
            if (trimmed === "") {
                res.status(400);
                throw new Error("NGO Name cannot be empty");
            }
            profile.ngoName = trimmed;
        }

        if (description !== undefined) {
            const desc = String(description).trim();
            if (desc.length > 5000) {
                res.status(400);
                throw new Error("Description cannot exceed 5000 characters");
            }
            profile.description = desc;
        }

        if (mobileNo !== undefined && mobileNo !== null) {
            const mobile = String(mobileNo).trim();
            if (mobile === "") {
                res.status(400);
                throw new Error("Mobile number cannot be empty");
            }
            // Validate format
            if (!/^[\d\s\-\+]+$/.test(mobile)) {
                res.status(400);
                throw new Error("Mobile number can only contain digits, +, spaces, and dashes");
            }
            profile.mobileNo = mobile;
        }

        if (email !== undefined) {
            const emailVal = String(email).trim().toLowerCase();
            if (emailVal !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
                res.status(400);
                throw new Error("Invalid email address format");
            }
            profile.email = emailVal;
        }

        if (website !== undefined) {
            const web = String(website).trim();
            if (web !== "" && !/^https?:\/\/.+/.test(web)) {
                res.status(400);
                throw new Error("Website must start with http:// or https://");
            }
            profile.website = web;
        }

        if (address !== undefined) {
            profile.address = String(address).trim();
        }
        if (addressMap !== undefined) {
            profile.addressMap = String(addressMap).trim();
        }

        // Handle social links
        if (socialLinks && typeof socialLinks === "object") {
            profile.socialLinks = {
                facebook: socialLinks.facebook || profile.socialLinks?.facebook || "",
                twitter: socialLinks.twitter || profile.socialLinks?.twitter || "",
                instagram: socialLinks.instagram || profile.socialLinks?.instagram || "",
                linkedin: socialLinks.linkedin || profile.socialLinks?.linkedin || "",
                youtube: socialLinks.youtube || profile.socialLinks?.youtube || "",
            };
        } else {
            // Handle individual social link fields
            if (facebook !== undefined) profile.socialLinks.facebook = String(facebook).trim();
            if (twitter !== undefined) profile.socialLinks.twitter = String(twitter).trim();
            if (instagram !== undefined) profile.socialLinks.instagram = String(instagram).trim();
            if (linkedin !== undefined) profile.socialLinks.linkedin = String(linkedin).trim();
            if (youtube !== undefined) profile.socialLinks.youtube = String(youtube).trim();
        }

        // Handle profile picture
        const finalUseUpload =
            useUpload !== undefined
                ? toBool(useUpload)
                : imageToggle !== undefined
                    ? toBool(imageToggle)
                    : req.file
                        ? true
                        : profile.useUpload;

        profile.useUpload = finalUseUpload;

        if (finalUseUpload) {
            // Upload flow - use uploaded file
            if (req.file?.filename) {
                profile.profilePicture = getImagePublicPath(req.file.filename);
            }
            // If no new file uploaded, keep existing
        } else {
            // URL flow
            if (profilePictureUrl !== undefined && profilePictureUrl !== null) {
                profile.profilePicture = String(profilePictureUrl).trim();
            }
        }

        await profile.save();

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: profile,
        });
    } catch (err) {
        next(err);
    }
};

// UPDATE Profile Picture Only (Admin only)
export const updateProfilePicture = async (req, res, next) => {
    try {
        const { profilePicture: profilePictureUrl, useUpload, imageToggle } = req.body;

        const profile = await Profile.getSingleton();

        const finalUseUpload =
            useUpload !== undefined
                ? toBool(useUpload)
                : imageToggle !== undefined
                    ? toBool(imageToggle)
                    : req.file
                        ? true
                        : profile.useUpload;

        profile.useUpload = finalUseUpload;

        if (finalUseUpload) {
            if (!req.file?.filename) {
                res.status(400);
                throw new Error("Profile picture file is required when useUpload=1");
            }
            profile.profilePicture = getImagePublicPath(req.file.filename);
        } else {
            if (!profilePictureUrl || String(profilePictureUrl).trim() === "") {
                res.status(400);
                throw new Error("Profile picture URL is required when useUpload=0");
            }
            profile.profilePicture = String(profilePictureUrl).trim();
        }

        await profile.save();

        res.status(200).json({
            success: true,
            message: "Profile picture updated successfully",
            data: {
                profilePicture: profile.profilePicture,
                useUpload: profile.useUpload,
            },
        });
    } catch (err) {
        next(err);
    }
};

// DELETE Profile Picture Only (Admin only)
export const deleteProfilePicture = async (req, res, next) => {
    try {
        const profile = await Profile.getSingleton();

        profile.profilePicture = "";
        profile.useUpload = false;

        await profile.save();

        res.status(200).json({
            success: true,
            message: "Profile picture removed successfully",
            data: profile,
        });
    } catch (err) {
        next(err);
    }
};

// RESET Profile to Defaults (Admin only)
export const resetProfile = async (req, res, next) => {
    try {
        const profile = await Profile.getSingleton();

        profile.profilePicture = "";
        profile.useUpload = false;
        profile.ngoName = "Your NGO Name";
        profile.description = "";
        profile.mobileNo = "+91 00000 00000";
        profile.email = "";
        profile.website = "";
        profile.address = "";
        profile.addressMap = "";
        profile.socialLinks = {
            facebook: "",
            twitter: "",
            instagram: "",
            linkedin: "",
            youtube: "",
        };

        await profile.save();

        res.status(200).json({
            success: true,
            message: "Profile reset to defaults successfully",
            data: profile,
        });
    } catch (err) {
        next(err);
    }
};