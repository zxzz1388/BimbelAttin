import { pgTable, serial, bigint, text, integer, timestamp } from "drizzle-orm/pg-core";

export const paymentHistoryTable = pgTable("payment_history", {
  id: serial("id").primaryKey(),
  paymentId: bigint("payment_id", { mode: "number" }).notNull(),
  registrationId: bigint("registration_id", { mode: "number" }).notNull(),
  kwitansiNo: text("kwitansi_no").notNull().unique(),
  amount: integer("amount").notNull().default(0),
  paymentMethod: text("payment_method"),
  notes: text("notes"),
  installmentNo: integer("installment_no").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type PaymentHistory = typeof paymentHistoryTable.$inferSelect;
export type InsertPaymentHistory = typeof paymentHistoryTable.$inferInsert;
