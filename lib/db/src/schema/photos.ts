import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";

export const photosTable = pgTable("photos", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  caption: text("caption"),
  cat: text("cat"),
  dataUrl: text("data_url"),
  date: text("date"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type Photo = typeof photosTable.$inferSelect;
export type InsertPhoto = typeof photosTable.$inferInsert;
