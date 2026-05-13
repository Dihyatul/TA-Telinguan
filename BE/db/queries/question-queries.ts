"use server";

import { db } from "../db";
import {
  questionTable,
  answerTable,
  InsertQuestion,
  InsertAnswer,
  SelectQuestion,
  SelectAnswer,
} from "../schema/question-schema";
import { eq, desc, and } from "drizzle-orm";

export async function createQuestion(data: InsertQuestion): Promise<SelectQuestion> {
  const now = Math.floor(Date.now() / 1000);
  const id = crypto.randomUUID();

  const inserted = await db
    .insert(questionTable)
    .values({
      id,
      userId: data.userId,
      text: data.text,
      description: data.description ?? "",
      createdAt: data.createdAt || now,
      updatedAt: data.updatedAt || now,
    })
    .returning();

  if (!inserted || inserted.length === 0) {
    throw new Error("Failed to create question");
  }

  return inserted[0];
}

export async function getQuestionById(id: string): Promise<SelectQuestion | null> {
  const questions = await db
    .select()
    .from(questionTable)
    .where(eq(questionTable.id, id))
    .limit(1);

  return questions.length > 0 ? questions[0] : null;
}

export async function getQuestionsByUserId(userId: string): Promise<SelectQuestion[]> {
  return await db
    .select()
    .from(questionTable)
    .where(eq(questionTable.userId, userId))
    .orderBy(desc(questionTable.createdAt));
}

export async function getAllQuestions(): Promise<SelectQuestion[]> {
  return await db
    .select()
    .from(questionTable)
    .orderBy(desc(questionTable.createdAt));
}

export async function updateQuestion(
  id: string,
  data: Partial<Omit<InsertQuestion, "userId">>
): Promise<SelectQuestion> {
  const now = Math.floor(Date.now() / 1000);
  const updatePayload: Partial<InsertQuestion & { updatedAt: number }> = {
    updatedAt: now,
  };

  if (data.text !== undefined) updatePayload.text = data.text;
  if (data.description !== undefined) updatePayload.description = data.description;

  const updated = await db
    .update(questionTable)
    .set(updatePayload)
    .where(eq(questionTable.id, id))
    .returning();

  if (!updated || updated.length === 0) {
    throw new Error("Failed to update question");
  }

  return updated[0];
}

export async function deleteQuestion(id: string): Promise<void> {
  const deleted = await db
    .delete(questionTable)
    .where(eq(questionTable.id, id))
    .returning();

  if (!deleted || deleted.length === 0) {
    throw new Error("Question not found");
  }
}

export async function createAnswer(data: InsertAnswer): Promise<SelectAnswer> {
  const now = Math.floor(Date.now() / 1000);
  const id = crypto.randomUUID();

  const inserted = await db
    .insert(answerTable)
    .values({
      id,
      questionId: data.questionId,
      text: data.text,
      isCorrect: data.isCorrect,
      createdAt: data.createdAt || now,
    })
    .returning();

  if (!inserted || inserted.length === 0) {
    throw new Error("Failed to create answer");
  }

  return inserted[0];
}

export async function createMultipleAnswers(
  answers: Omit<InsertAnswer, "id" | "createdAt">[]
): Promise<SelectAnswer[]> {
  const now = Math.floor(Date.now() / 1000);

  const answersWithIds = answers.map((answer) => ({
    id: crypto.randomUUID(),
    questionId: answer.questionId,
    text: answer.text,
    isCorrect: answer.isCorrect,
    createdAt: now,
  }));

  const inserted = await db
    .insert(answerTable)
    .values(answersWithIds)
    .returning();

  if (!inserted || inserted.length === 0) {
    throw new Error("Failed to create answers");
  }

  return inserted;
}

export async function getAnswersByQuestionId(questionId: string): Promise<SelectAnswer[]> {
  return await db
    .select()
    .from(answerTable)
    .where(eq(answerTable.questionId, questionId));
}

export async function getCorrectAnswer(questionId: string): Promise<SelectAnswer | null> {
  const answers = await db
    .select()
    .from(answerTable)
    .where(and(eq(answerTable.questionId, questionId), eq(answerTable.isCorrect, 1)))
    .limit(1);

  return answers.length > 0 ? answers[0] : null;
}

export async function updateAnswer(
  id: string,
  data: Partial<Omit<InsertAnswer, "questionId">>
): Promise<SelectAnswer> {
  const updatePayload: Partial<InsertAnswer> = {};

  if (data.text !== undefined) updatePayload.text = data.text;
  if (data.isCorrect !== undefined) updatePayload.isCorrect = data.isCorrect;

  const updated = await db
    .update(answerTable)
    .set(updatePayload)
    .where(eq(answerTable.id, id))
    .returning();

  if (!updated || updated.length === 0) {
    throw new Error("Failed to update answer");
  }

  return updated[0];
}

export async function deleteAnswer(id: string): Promise<void> {
  const deleted = await db
    .delete(answerTable)
    .where(eq(answerTable.id, id))
    .returning();

  if (!deleted || deleted.length === 0) {
    throw new Error("Answer not found");
  }
}

export async function deleteAnswersByQuestionId(questionId: string): Promise<void> {
  await db
    .delete(answerTable)
    .where(eq(answerTable.questionId, questionId));
}

export async function getQuestionWithAnswers(
  questionId: string
): Promise<(SelectQuestion & { answers: SelectAnswer[] }) | null> {
  const question = await getQuestionById(questionId);
  if (!question) return null;

  const answers = await getAnswersByQuestionId(questionId);

  return {
    ...question,
    answers,
  };
}
