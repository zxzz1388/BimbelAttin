import {
  pgTable,
  text,
  bigserial,
  integer,
  timestamp,
} from "drizzle-orm/pg-core";

export const registrationsTable = pgTable("registrations", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  parentPhone: text("parent_phone"),
  email: text("email"),
  school: text("school"),
  grade: text("grade"),
  program: text("program").notNull(),
  branch: text("branch").notNull(),
  branchId: integer("branch_id"),
  message: text("message"),
  status: text("status").notNull().default("Baru"),
  discCode: text("disc_code"),
  discPct: integer("disc_pct").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type Registration = typeof registrationsTable.$inferSelect;
export type InsertRegistration = typeof registrationsTable.$inferInsert;
