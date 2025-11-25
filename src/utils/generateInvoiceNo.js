// src/utils/generateInvoiceNo.js
import Invoice from "../models/invoice.model.js";

// Format: INV-YYYYMM-#### (e.g., INV-202511-0007)
export async function generateInvoiceNo() {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const prefix = `INV-${yyyy}${mm}`;

    const last = await Invoice.findOne({ invoiceNo: new RegExp(`^${prefix}`) })
        .sort({ invoiceNo: -1 })
        .select("invoiceNo")
        .lean();

    let seq = 1;
    if (last?.invoiceNo) {
        const m = last.invoiceNo.match(/-(\d{4})$/);
        if (m) seq = parseInt(m[1], 10) + 1;
    }
    return `${prefix}-${String(seq).padStart(4, "0")}`;
}