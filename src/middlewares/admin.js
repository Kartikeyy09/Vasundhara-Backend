// src/middlewares/admin.js
const adminOnly = (req, res, next) => {
    try {
        if (!req.user || req.user.role !== "Admin") {
            return res.status(403).json({ message: "Admin access required." });
        }
        next();
    } catch (err) {
        return res.status(403).json({ message: "Admin authorization failed." });
    }
};

export default adminOnly;