// src/utils/emailService.js
import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
    pool: true,                 // keepalive + pooling for speed
    maxConnections: 3,          // up to 3 parallel connections
    maxMessages: 100,           // reuse connection for up to 100 messages
    rateDelta: 1000,            // rate limit window (ms)
    rateLimit: 5,               // max 5 messages per rateDelta

    service: "gmail",
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER, // Gmail address
        pass: process.env.EMAIL_PASS, // Gmail App Password
    },
});

export async function sendEmail({ to, subject, html, from }) {
    const fromHeader = from || process.env.EMAIL_FROM || `"Vasundhara" <${process.env.EMAIL_USER}>`;
    return transporter.sendMail({ from: fromHeader, to, subject, html });
}