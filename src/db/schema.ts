import { boolean, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const tasks = pgTable("showcase_tasks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  priority: integer("priority").notNull().default(1),
  done: boolean("done").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const journalEntries = pgTable("showcase_journal_entries", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  words: integer("words").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
