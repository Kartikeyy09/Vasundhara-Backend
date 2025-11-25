// src/routes/invoiceRoutes.js
import express from "express";
import * as invoiceController from "../controllers/invoice.controller.js";
import auth from "../middlewares/auth.js";

const router = express.Router();

// Protected routes (adjust to adminOnly if needed)
router.get("/", auth, invoiceController.getAllInvoices);
router.post("/", auth, invoiceController.createInvoice);
router.get("/:id", auth, invoiceController.getInvoiceById);
router.put("/:id", auth, invoiceController.updateInvoice);
router.delete("/:id", auth, invoiceController.deleteInvoice);

export default router;