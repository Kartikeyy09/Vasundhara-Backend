// src/middlewares/errorHandler.js
// A robust, centralized error handling middleware for Express.js

const errorHandler = (err, req, res, next) => {
    // Default to 500 Internal Server Error if no status code is set
    let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    let message = err.message;

    // --- Handle Specific Mongoose Errors ---

    // 1. Mongoose Bad ObjectId (CastError)
    if (err.name === "CastError" && err.kind === "ObjectId") {
        statusCode = 404; // Treat as Not Found, as the ID format is wrong
        message = "Resource not found. Invalid ID format.";
    }

    // 2. Mongoose Duplicate Key Error (code 11000)
    if (err.code === 11000) {
        statusCode = 400; // Bad Request
        const field = Object.keys(err.keyValue || {})[0] || "field";
        message = `Duplicate value entered for ${field} field. Please choose another value.`;
    }

    // 3. Mongoose Validation Error (ValidationError)
    if (err.name === "ValidationError") {
        statusCode = 400; // Bad Request
        message = Object.values(err.errors || {})
            .map((item) => item.message)
            .join(", ");
    }

    // Log the error for developers
    console.error(
        `[ERROR] ${statusCode} - ${message}\nStack: ${process.env.NODE_ENV === "production" ? "hidden" : err.stack
        }`
    );

    // Send the final, formatted error response
    res.status(statusCode).json({
        message,
        stack: process.env.NODE_ENV === "production" ? null : err.stack,
    });
};

export default errorHandler;