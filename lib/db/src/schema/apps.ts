import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";

export const appsTable = pgTable("apps", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  url: text("url").notNull(),
  iconUrl: text("icon_url"),
  category: text("category"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
