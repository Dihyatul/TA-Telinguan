import { integer, pgTable, text } from "drizzle-orm/pg-core";

export const userTable = pgTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull().default("user"), // 'user' or 'admin'

  instansi: text("instansi"),
  nim_nisn: text("nim_nisn"),

  createdAt: integer("created_at").notNull(),
});

export type InsertUser = Omit<typeof userTable.$inferInsert, "id" | "createdAt"> & {
  id?: string;
  createdAt?: number;
  nimNisn?: string; // Alias for nim_nisn
};

export type SelectUser = typeof userTable.$inferSelect;