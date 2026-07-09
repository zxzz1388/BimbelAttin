import {
  pgTable,
  text,
  serial,
  integer,
  jsonb,
  timestamp,
} from "drizzle-orm/pg-core";

export type TryoutOption = {
  text: string;
  img?: string | null;
};

export type TryoutQuestion = {
  q: string;
  img?: string | null;
  opts: TryoutOption[];
  ans: number;
  exp?: string | null;
  expImg?: string | null;
};

export const tryoutsTable = pgTable("tryouts", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  cat: text("cat"),
  grade: text("grade"),
  subject: text("subject"),
  duration: integer("duration"),
  questions: jsonb("questions").notNull().$type<TryoutQuestion[]>(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type Tryout = typeof tryoutsTable.$inferSelect;
export type InsertTryout = typeof tryoutsTable.$inferInsert;
