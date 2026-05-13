import { integer, pgTable, text } from "drizzle-orm/pg-core";
import { userTable } from "./user-schema";

export const questionTable = pgTable("questions", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => userTable.id, { onDelete: "cascade" }),
  text: text("text").notNull(),
  description: text("description"),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const answerTable = pgTable("answers", {
  id: text("id").primaryKey(),
  questionId: text("question_id")
    .notNull()
    .references(() => questionTable.id, { onDelete: "cascade" }),
  text: text("text").notNull(),
  isCorrect: integer("is_correct").notNull().default(0), // 0 = false, 1 = true
  createdAt: integer("created_at").notNull(),
});

// Types for questions
export type InsertQuestion = Omit<
  typeof questionTable.$inferInsert,
  "id" | "createdAt" | "updatedAt"
> & {
  id?: string;
  createdAt?: number;
  updatedAt?: number;
};
export type SelectQuestion = typeof questionTable.$inferSelect;

// Types for answers
export type InsertAnswer = Omit<typeof answerTable.$inferInsert, "id" | "createdAt"> & {
  id?: string;
  createdAt?: number;
};
export type SelectAnswer = typeof answerTable.$inferSelect;
