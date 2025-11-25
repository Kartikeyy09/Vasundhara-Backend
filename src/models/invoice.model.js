// src/models/invoice.model.js
import mongoose from "mongoose";

const ItemSchema = new mongoose.Schema({
    description: { type: String, required: true, trim: true },
    hsn: { type: String, required: true, trim: true },
    amount: { type: Number, required: true },
    cgstRate: { type: Number, default: 0 },
    sgstRate: { type: Number, default: 0 },
    igstRate: { type: Number, default: 0 },
});

const InvoiceSchema = new mongoose.Schema(
    {
        // Seller Details
        sellerName: { type: String, required: true, trim: true },
        sellerAddress: { type: String, required: true, trim: true },
        sellerPan: { type: String, trim: true },
        sellerGstin: { type: String, required: true, trim: true },
        sellerEmail: { type: String, trim: true },
        sellerState: { type: String, required: true, trim: true },
        sellerStateCode: { type: String, required: true, trim: true },

        // Buyer Details
        buyerName: { type: String, required: true, trim: true },
        buyerAddress: { type: String, required: true, trim: true },
        buyerGstin: { type: String, required: true, trim: true },
        buyerState: { type: String, required: true, trim: true },
        buyerStateCode: { type: String, required: true, trim: true },

        // Invoice Info
        invoiceNo: { type: String, required: true, unique: true, trim: true },
        invoiceDate: { type: Date, required: true },
        periodFrom: { type: Date },
        periodTo: { type: Date },

        // Bank Details
        bankName: { type: String, trim: true },
        bankAcNo: { type: String, trim: true },
        bankIfsc: { type: String, trim: true },

        // Declaration & Terms
        declaration: { type: String, trim: true },
        termsOfDelivery: { type: String, trim: true },

        // NEW extra text fields you asked for
        suppliersRef: { type: String, trim: true },        // "Supplier's Ref"
        buyersOrderNo: { type: String, trim: true },       // "Buyer's Order No."
        deliveryNoteDate: { type: String, trim: true },    // text as requested
        despatchedThrough: { type: String, trim: true },   // text as requested

        // Items
        items: [ItemSchema],
    },
    { timestamps: true }
);

// toJSON: id field instead of _id
InvoiceSchema.set("toJSON", {
    virtuals: true,
    versionKey: false,
    transform: function (doc, ret) {
        ret.id = ret._id;
        delete ret._id;
    },
});

const Invoice = mongoose.model("Invoice", InvoiceSchema);
export default Invoice;