"use server";

import { InsertExample, SelectExample } from "../schema/example-schema";

// In-memory storage for testing (data resets on server restart)
const storage = new Map<string, SelectExample>();

function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export const createExample = async (data: InsertExample) => {
  try {
    const id = data.id || generateId();
    const newExample: SelectExample = {
      id,
      name: data.name || "",
      age: data.age || 0,
      email: data.email || "",
      createdAt: Math.floor(Date.now() / 1000),
      updatedAt: Math.floor(Date.now() / 1000),
    };
    storage.set(id, newExample);
    console.log("Created example:", newExample);
    return newExample;
  } catch (error) {
    console.error("Error creating example:", error);
    throw new Error("Failed to create example");
  }
};

export const getExampleById = async (id: string) => {
  try {
    const example = storage.get(id);
    if (!example) {
      throw new Error("Example not found");
    }
    return example;
  } catch (error) {
    console.error("Error getting example by ID:", error);
    throw new Error("Failed to get example");
  }
};

export const getAllExamples = async (): Promise<SelectExample[]> => {
  try {
    return Array.from(storage.values());
  } catch (error) {
    console.error("Error getting all examples:", error);
    throw new Error("Failed to get examples");
  }
};

export const updateExample = async (id: string, data: Partial<InsertExample>) => {
  try {
    const example = storage.get(id);
    if (!example) {
      throw new Error("Example not found");
    }
    const updatedExample: SelectExample = {
      ...example,
      ...data,
      id: example.id,
      createdAt: example.createdAt,
      updatedAt: Math.floor(Date.now() / 1000),
    };
    storage.set(id, updatedExample);
    console.log("Updated example:", updatedExample);
    return updatedExample;
  } catch (error) {
    console.error("Error updating example:", error);
    throw new Error("Failed to update example");
  }
};

export const deleteExample = async (id: string) => {
  try {
    const exists = storage.has(id);
    if (!exists) {
      throw new Error("Example not found");
    }
    storage.delete(id);
    console.log("Deleted example with id:", id);
  } catch (error) {
    console.error("Error deleting example:", error);
    throw new Error("Failed to delete example");
  }
};
