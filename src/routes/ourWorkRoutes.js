// src/routes/ourWorkRoutes.js
import express from "express";
import auth from "../middlewares/auth.js";
import adminOnly from "../middlewares/admin.js";
import uploadImage from "../middlewares/uploadMiddleware.js";
import {
    getOurWorkSummary,
    getAllOurWork,
    getOurWorkById,
    createOurWork,
    updateOurWork,
    deleteOurWork,
    deleteAllOurWork,
} from "../controllers/ourWorkController.js";

const router = express.Router();

// Public GETs
router.get("/summary", getOurWorkSummary);
router.get("/", getAllOurWork);
router.get("/:id", getOurWorkById);

// Admin writes
router.post("/", auth, adminOnly, uploadImage.single("coverImage"), createOurWork);

const uploadFields = uploadImage.fields([
    { name: "coverImage", maxCount: 1 },     // single (toggle)
    { name: "heroImage", maxCount: 1 },      // single (toggle)
    { name: "whatImage", maxCount: 1 },      // single (toggle)
    { name: "solutionsImages", maxCount: 4 },// multi (device-only)
    { name: "galleryImages", maxCount: 6 },  // multi (device-only)
]);
router.put("/:id", auth, adminOnly, uploadFields, updateOurWork);

router.delete("/:id", auth, adminOnly, deleteOurWork);
router.delete("/", auth, adminOnly, deleteAllOurWork);

export default router;