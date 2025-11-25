// src/controllers/invoice.controller.js
import Invoice from "../models/invoice.model.js";
import { generateInvoiceNo } from "../utils/generateInvoiceNo.js";

// Create
export const createInvoice = async (req, res, next) => {
    try {
        let attempts = 0;
        let saved;

        while (attempts < 3) {
            const invoiceNo = await generateInvoiceNo();
            try {
                const doc = new Invoice({
                    ...req.body,
                    invoiceNo, // force our generated invoice number
                });
                saved = await doc.save();
                break; // success
            } catch (err) {
                if (err.code === 11000 && String(err.keyValue?.invoiceNo || "").startsWith("INV-")) {
                    attempts += 1; // retry on duplicate invoiceNo
                    continue;
                }
                throw err;
            }
        }

        if (!saved) {
            throw new Error("Failed to generate a unique invoice number. Please try again.");
        }

        res.status(201).json(saved);
    } catch (err) {
        next(err);
    }
};

// Get all
export const getAllInvoices = async (req, res, next) => {
    try {
        const invoices = await Invoice.find().sort({ createdAt: -1 });
        res.status(200).json(invoices);
    } catch (err) {
        next(err);
    }
};

// Get one
export const getInvoiceById = async (req, res, next) => {
    try {
        const invoice = await Invoice.findById(req.params.id);
        if (!invoice) {
            res.status(404);
            throw new Error("Invoice not found");
        }
        res.status(200).json(invoice);
    } catch (err) {
        next(err);
    }
};

// Update
export const updateInvoice = async (req, res, next) => {
    try {
        // Optional: prevent invoiceNo update (uncomment to lock number)
        // if ("invoiceNo" in req.body) delete req.body.invoiceNo;

        const updated = await Invoice.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!updated) {
            res.status(404);
            throw new Error("Invoice not found");
        }
        res.status(200).json(updated);
    } catch (err) {
        next(err);
    }
};

// Delete
export const deleteInvoice = async (req, res, next) => {
    try {
        const deleted = await Invoice.findByIdAndDelete(req.params.id);
        if (!deleted) {
            res.status(404);
            throw new Error("Invoice not found");
        }
        res.status(200).json({ message: "Invoice deleted successfully" });
    } catch (err) {
        next(err);
    }
};