"use server";

import bcrypt from "bcryptjs";
import { db } from "../db";
import { userTable, InsertUser, SelectUser } from "../schema/user-schema";
import { eq } from "drizzle-orm";

function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export const signup = async (data: InsertUser): Promise<SelectUser> => {
  if (!data.password || data.password.length < 6) {
    throw new Error("Password must be at least 6 characters");
  }

  const existing = await db
    .select()
    .from(userTable)
    .where(eq(userTable.email, data.email))
    .limit(1);

  if (existing.length > 0) {
    throw new Error("Email already exists");
  }

  const id = data.id || generateId();
  const hashedPassword = await hashPassword(data.password);
  const createdAt = data.createdAt ?? Math.floor(Date.now() / 1000);

  const inserted = await db
  .insert(userTable)
  .values({
    id,
    email: data.email,
    password: hashedPassword,
    name: data.name,
    role: data.role || "user",
    instansi: data.instansi || null,
    nim_nisn: data.nimNisn || null,
    createdAt,
  })
  .returning();

  if (!inserted || inserted.length === 0) {
    throw new Error("Failed to create user");
  }

  return inserted[0];
};

export const login = async (email: string, password: string): Promise<SelectUser> => {
  const users = await db
    .select()
    .from(userTable)
    .where(eq(userTable.email, email))
    .limit(1);

  if (users.length === 0) {
    throw new Error("Invalid email or password");
  }

  const user = users[0];
  const isPasswordValid = await comparePassword(password, user.password);

  if (!isPasswordValid) {
    throw new Error("Invalid email or password");
  }

  return user;
};

export const getUserById = async (id: string): Promise<SelectUser> => {
  const users = await db
    .select()
    .from(userTable)
    .where(eq(userTable.id, id))
    .limit(1);

  if (users.length === 0) {
    throw new Error("User not found");
  }

  return users[0];
};

export const getUserByEmail = async (email: string): Promise<SelectUser> => {
  const users = await db
    .select()
    .from(userTable)
    .where(eq(userTable.email, email))
    .limit(1);

  if (users.length === 0) {
    throw new Error("User not found");
  }

  return users[0];
};

export const getAllUsers = async (): Promise<SelectUser[]> => {
  return await db.select().from(userTable);
};
