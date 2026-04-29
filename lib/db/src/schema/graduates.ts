import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";

export const graduatesTable = pgTable("graduates", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  year: text("year"),
  caption: text("caption"),
  dataUrl: text("data_url"),
  count: text("count"),
  universities: text("universities"),
  date: text("date"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type Graduate = typeof graduatesTable.$inferSelect;
export type InsertGraduate = typeof graduatesTable.$inferInsert;
