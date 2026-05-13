"use server";

import { db } from "../db";
import { documentTable, InsertDocument, SelectDocument } from "../schema/document-schema-pg";
import { eq, desc } from "drizzle-orm";

export async function createDocument(data: InsertDocument): Promise<SelectDocument> {
  const now = Math.floor(Date.now() / 1000);
  const id = crypto.randomUUID();

  const document = await db
    .insert(documentTable)
    .values({
      id,
      title: data.title,
      fileName: data.fileName,
      filePath: data.filePath,
      fileType: data.fileType || 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      fileSize: data.fileSize || null,
      uploadedBy: data.uploadedBy || null,
      createdAt: now,
    })
    .returning();

  if (!document || document.length === 0) {
    throw new Error("Failed to create document");
  }

  return document[0];
}

export async function getAllDocuments(): Promise<SelectDocument[]> {
  const documents = await db
    .select()
    .from(documentTable)
    .orderBy(desc(documentTable.createdAt));

  return documents;
}

export async function getDocumentById(id: string): Promise<SelectDocument | null> {
  const document = await db
    .select()
    .from(documentTable)
    .where(eq(documentTable.id, id))
    .limit(1);

  return document.length > 0 ? document[0] : null;
}

export async function getDocumentsByUser(userId: string): Promise<SelectDocument[]> {
  const documents = await db
    .select()
    .from(documentTable)
    .where(eq(documentTable.uploadedBy, userId))
    .orderBy(desc(documentTable.createdAt));

  return documents;
}

export async function deleteDocument(id: string): Promise<void> {
  const deleted = await db
    .delete(documentTable)
    .where(eq(documentTable.id, id))
    .returning();

  if (!deleted || deleted.length === 0) {
    throw new Error("Document not found");
  }
}
