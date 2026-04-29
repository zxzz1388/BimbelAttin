import { pgTable, text, serial, integer, boolean } from "drizzle-orm/pg-core";

export const discountsTable = pgTable("discounts", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  pct: integer("pct").notNull(),
  description: text("description"),
  active: boolean("active").notNull().default(true),
  used: integer("used").notNull().default(0),
});

export type Discount = typeof discountsTable.$inferSelect;
export type InsertDiscount = typeof discountsTable.$inferInsert;
