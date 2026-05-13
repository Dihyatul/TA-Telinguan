import { integer, pgTable, text } from "drizzle-orm/pg-core";

export const exampleTable = pgTable("example", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  age: integer("age").notNull(),
  email: text("email").notNull(),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull()
});

export type InsertExample = Omit<typeof exampleTable.$inferInsert, 'id' | 'createdAt' | 'updatedAt'> & {
  id?: string;
  createdAt?: number;
  updatedAt?: number;
};
export type SelectExample = typeof exampleTable.$inferSelect;
