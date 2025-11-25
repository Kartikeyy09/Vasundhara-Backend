// src/utils/emailService.js
import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
    service: "gmail",
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER, // Gmail address
        pass: process.env.EMAIL_PASS, // Gmail App Password (not your login password)
    },
});

export async function sendEmail({ to, subject, html, from }) {
    const fromHeader = from || process.env.EMAIL_FROM || `"Vasundhara" <${process.env.EMAIL_USER}>`;
    return transporter.sendMail({ from: fromHeader, to, subject, html });
}