import { pgTable, text, serial } from "drizzle-orm/pg-core";

export const marketingTable = pgTable("marketing", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  discCode: text("disc_code").notNull(),
});
