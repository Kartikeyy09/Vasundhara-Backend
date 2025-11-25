// src/middlewares/auth.js
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/jwt.js";

const auth = (req, res, next) => {
    try {
        const header = req.header("Authorization");
        if (!header || !header.startsWith("Bearer ")) {
            return res.status(401).json({ message: "No token, authorization denied" });
        }

        const token = header.split(" ")[1];
        const decoded = jwt.verify(token, JWT_SECRET);

        req.user = { id: decoded.id, email: decoded.email, role: decoded.role };
        next();
    } catch (err) {
        const isExpired = err?.name === "TokenExpiredError";
        return res.status(401).json({ message: isExpired ? "Token expired" : "Token is not valid" });
    }
};

export default auth;