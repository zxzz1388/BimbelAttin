import { pgTable, serial, text, jsonb } from "drizzle-orm/pg-core";

export const programsTable = pgTable("programs", {
  id: serial("id").primaryKey(),
  type: text("type").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  target: text("target"),
  duration: text("duration"),
  features: jsonb("features").notNull().$type<string[]>().default([]),
});

export type Program = typeof programsTable.$inferSelect;
