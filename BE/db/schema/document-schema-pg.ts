import { integer, pgTable, text } from "drizzle-orm/pg-core";
import { userTable } from "./user-schema";

export const documentTable = pgTable("documents", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  fileName: text("file_name").notNull(),
  filePath: text("file_path").notNull(),
  fileType: text("file_type").notNull().default("application/vnd.openxmlformats-officedocument.wordprocessingml.document"),
  fileSize: integer("file_size"),
  uploadedBy: text("uploaded_by").references(() => userTable.id, { onDelete: "set null" }),
  createdAt: integer("created_at").notNull(),
});

// Types for documents
export type InsertDocument = Omit<typeof documentTable.$inferInsert, "id" | "createdAt"> & {
  id?: string;
  createdAt?: number;
};
export type SelectDocument = typeof documentTable.$inferSelect;
