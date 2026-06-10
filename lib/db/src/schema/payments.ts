import { pgTable, serial, bigint, text, integer, timestamp } from "drizzle-orm/pg-core";

export const paymentsTable = pgTable("payments", {
  id: serial("id").primaryKey(),
  registrationId: bigint("registration_id", { mode: "number" }).notNull(),
  invoiceNo: text("invoice_no").notNull().unique(),
  programCost: integer("program_cost").notNull().default(0),
  voucherCode: text("voucher_code"),
  voucherName: text("voucher_name"),
  voucherAmount: integer("voucher_amount").notNull().default(0),
  totalPaid: integer("total_paid").notNull().default(0),
  dueDate: text("due_date"),
  paymentMethod: text("payment_method"),
  notes: text("notes"),
  status: text("status").notNull().default("Cicilan"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Payment = typeof paymentsTable.$inferSelect;
export type InsertPayment = typeof paymentsTable.$inferInsert;
