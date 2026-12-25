import { z } from "zod";
import { fromError } from "zod-validation-error";

export const docTypeSchema = z.enum([
  "invoice",
  "order",
  "quotation",
  "performa_invoice",
  "estimate",
  "receipt",
  "purchase",
  "cash_sale",
]);

export const documentStatusSchema = z.enum([
  "draft",
  "sent",
  "paid",
  "cancelled",
  "converted",
]);

export const taxTypeSchema = z.enum(["cgst_sgst", "igst", "none"]);

export const itemSchema = z.object({
  description: z.string().min(1, "Description is required."),
  size: z.string().optional().default(""),
  hsn_code: z.string().optional().default(""),
  qty: z.number().positive("Quantity must be greater than 0."),
  unit: z.string().optional().default("sq.ft"),
  rate: z.number().min(0, "Rate cannot be negative."),
  actual_length: z.number().min(0).optional().default(0),
  actual_width: z.number().min(0).optional().default(0),
  nos: z.number().int().min(1).optional().default(1),
  calculated_length: z.number().min(0).optional().default(0),
  calculated_width: z.number().min(0).optional().default(0),
  item_type: z.enum(["glass", "charge"]).optional().default("glass"),
  thickness: z.number().min(0).optional().default(0),
  length_mm: z.number().min(0).optional().default(0),
  width_mm: z.number().min(0).optional().default(0),
  pcs: z.number().int().min(0).optional().default(0),
});

export const additionalChargeSchema = z.object({
  label: z.string().min(1, "Charge label is required."),
  amount: z.number().min(0, "Amount cannot be negative."),
});

export const taxableChargeSchema = z.object({
  label: z.string().min(1, "Charge label is required."),
  amount: z.number().min(0, "Amount cannot be negative."),
});

export const createDocumentSchema = z.object({
  doc_type: docTypeSchema,
  doc_number: z.string().optional(),
  doc_date: z.string().optional(),
  order_number: z.string().optional().default(""),
  order_date: z.string().optional().default(""),
  customer_id: z.string().uuid().nullable().optional(),
  bill_to_name: z.string().min(1, "Customer name is required."),
  bill_to_address: z.string().nullable().optional().default(""),
  bill_to_contact_person: z.string().nullable().optional().default(""),
  bill_to_contact_number: z.string().nullable().optional().default(""),
  bill_to_email: z.string().nullable().optional().default(""),
  bill_to_gst: z.string().nullable().optional().default(""),
  ship_to_name: z.string().nullable().optional().default(""),
  ship_to_address: z.string().nullable().optional().default(""),
  ship_to_contact_person: z.string().nullable().optional().default(""),
  ship_to_contact_number: z.string().nullable().optional().default(""),
  tax_type: taxTypeSchema.optional().default("cgst_sgst"),
  tax_rate: z.number().optional().default(0.18),
  discount_amount: z.number().min(0).optional().default(0),
  additional_charges: z.array(additionalChargeSchema).optional().default([]),
  taxable_charges: z.array(taxableChargeSchema).optional().default([]),
  remarks: z.string().nullable().optional().default(null),
  status: z.string().optional().default("draft"),
  irn: z.string().nullable().optional().default(null),
  ack_number: z.string().nullable().optional().default(null),
  ack_date: z.string().nullable().optional().default(null),
  place_of_supply: z.string().nullable().optional().default(null),
  bilty_number: z.string().nullable().optional().default(null),
  vehicle_number: z.string().nullable().optional().default(null),
  driver_name: z.string().nullable().optional().default(null),
  items: z.array(itemSchema).min(1, "Add at least one line item."),
});

export const updateDocumentSchema = createDocumentSchema.omit({
  doc_type: true,
});

export const paymentModeSchema = z.enum([
  "cash",
  "bank_transfer",
  "upi",
  "cheque",
  "adjustment",
]);

// Quick cash sale: counter order with partial / advance payment support.
// Creates an Order document WITHOUT GST by default (add GST at invoice conversion).
// Customer name required when no customer_id (enforced in API). Paid can be 0 (full credit).
export const createCashSaleSchema = z.object({
  customer_id: z.string().uuid().nullable().optional(),
  customer_name: z.string().optional().default(""),
  customer_phone: z.string().optional().default(""),
  doc_date: z.string().optional(),
  order_number: z.string().optional().default(""),
  tax_type: taxTypeSchema.optional().default("none"),
  discount_amount: z.number().min(0).optional().default(0),
  taxable_charges: z.array(taxableChargeSchema).optional().default([]),
  remarks: z.string().nullable().optional().default(null),
  items: z.array(itemSchema).min(1, "Add at least one line item."),
  payment_mode: paymentModeSchema.optional().default("cash"),
  reference_number: z.string().nullable().optional().default(""),
  amount_paid: z
    .number()
    .min(0, "Paid amount cannot be negative.")
    .optional()
    .default(0),
});

export const expenseCategorySchema = z.enum([
  "material",
  "labour",
  "transport",
  "rent_utilities",
  "office",
  "other",
]);

export const createExpenseSchema = z.object({
  expense_date: z.string().optional(),
  category: expenseCategorySchema.optional().default("other"),
  description: z.string().optional().default(""),
  amount: z.number().positive("Amount must be greater than 0."),
  payment_mode: paymentModeSchema.optional().default("cash"),
  reference_number: z.string().nullable().optional().default(""),
});

export const updateExpenseSchema = createExpenseSchema.partial();

export const createWorkerSchema = z.object({
  name: z.string().min(1, "Worker name is required."),
  phone: z.string().optional().default(""),
  email: z.string().optional().default(""),
  opening_balance: z.number().optional().default(0),
  notes: z.string().nullable().optional().default(""),
});

export const updateWorkerSchema = createWorkerSchema.partial();

const labourEntryFields = z.object({
  entry_date: z.string().optional(),
  worker_name: z.string().min(1, "Worker name is required."),
  work_description: z.string().optional().default(""),
  amount_owed: z.number().min(0, "Work amount cannot be negative."),
  amount_paid: z
    .number()
    .min(0, "Paid amount cannot be negative.")
    .optional()
    .default(0),
  payment_mode: paymentModeSchema.optional().default("cash"),
  reference_number: z.string().nullable().optional().default(""),
  notes: z.string().nullable().optional().default(""),
});

export const createLabourEntrySchema = labourEntryFields.refine(
  (v) => v.amount_owed > 0 || v.amount_paid > 0,
  { message: "Enter work done or a payment amount." }
);

export const updateLabourEntrySchema = labourEntryFields.partial();

export const createPaymentSchema = z.object({
  customer_id: z.string().uuid().nullable().optional(),
  payment_date: z.string().optional(),
  amount: z.number().positive("Amount must be greater than 0."),
  payment_mode: paymentModeSchema.optional().default("cash"),
  reference_number: z.string().nullable().optional().default(""),
  document_id: z.string().uuid().nullable().optional(),
  notes: z.string().nullable().optional(),
  generate_receipt: z.boolean().optional().default(false),
});

export const updatePaymentSchema = createPaymentSchema.partial();

export const createPurchasePaymentSchema = z.object({
  document_id: z.string().uuid(),
  payment_date: z.string().optional(),
  amount: z.number().positive("Amount must be greater than 0."),
  payment_mode: paymentModeSchema.optional().default("cash"),
  reference_number: z.string().nullable().optional().default(""),
  notes: z.string().nullable().optional(),
});

export const createCustomerSchema = z.object({
  name: z.string().min(1, "Customer name is required."),
  address: z.string().nullable().optional(),
  contact_person: z.string().nullable().optional(),
  contact_number: z.string().nullable().optional(),
  email: z.string().nullable().optional(),
  gst: z.string().nullable().optional(),
  opening_balance: z
    .number()
    .min(0, "Opening balance cannot be negative.")
    .optional()
    .default(0),
});

export const updateCustomerSchema = createCustomerSchema.partial();

export const createSupplierSchema = z.object({
  name: z.string().min(1, "Supplier name is required."),
  address: z.string().optional().default(""),
  contact_person: z.string().optional().default(""),
  contact_number: z.string().optional().default(""),
  email: z.string().optional().default(""),
  gst: z.string().optional().default(""),
});

export function parseError(error: unknown): string {
  if (error instanceof z.ZodError) {
    return fromError(error).toString();
  }
  return "Invalid request.";
}
