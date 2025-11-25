// src/controllers/statsController.js
import Stat from "../models/Stats.js";

// GET all stats (public)
export const getAllStats = async (req, res, next) => {
    try {
        const stats = await Stat.find().sort({ order: 1, createdAt: 1 });
        res.status(200).json(stats);
    } catch (err) {
        next(err);
    }
};

// GET single stat by ID (public)
export const getStatById = async (req, res, next) => {
    try {
        const stat = await Stat.findById(req.params.id);
        if (!stat) {
            res.status(404);
            throw new Error("Stat not found");
        }
        res.status(200).json(stat);
    } catch (err) {
        next(err);
    }
};

// CREATE one stat (admin)
export const createStat = async (req, res, next) => {
    try {
        const { icon, color, number, label, order } = req.body;

        const stat = await Stat.create({
            icon,
            color,
            number,
            label,
            order: order ?? 0,
        });

        res.status(201).json({
            message: "Stat created successfully.",
            stat,
        });
    } catch (err) {
        next(err);
    }
};

// UPDATE one stat by ID (admin)
export const updateStat = async (req, res, next) => {
    try {
        const { id } = req.params;

        const update = {};
        if (req.body.icon !== undefined) update.icon = req.body.icon;
        if (req.body.color !== undefined) update.color = req.body.color;
        if (req.body.number !== undefined) update.number = Number(req.body.number);
        if (req.body.label !== undefined) update.label = req.body.label;
        if (req.body.order !== undefined) update.order = Number(req.body.order);

        const stat = await Stat.findByIdAndUpdate(id, update, {
            new: true,
            runValidators: true,
        });

        if (!stat) {
            res.status(404);
            throw new Error("Stat not found");
        }

        res.status(200).json({
            message: "Stat updated successfully.",
            stat,
        });
    } catch (err) {
        next(err);
    }
};

// DELETE one stat by ID (admin)
export const deleteStat = async (req, res, next) => {
    try {
        const { id } = req.params;
        const stat = await Stat.findByIdAndDelete(id);
        if (!stat) {
            res.status(404);
            throw new Error("Stat not found");
        }
        res.status(200).json({ message: "Stat deleted successfully." });
    } catch (err) {
        next(err);
    }
};

// DELETE all stats (admin) — optional reset endpoint
export const deleteAllStats = async (req, res, next) => {
    try {
        const result = await Stat.deleteMany({});
        res.status(200).json({ message: "All stats deleted.", deletedCount: result.deletedCount });
    } catch (err) {
        next(err);
    }
};