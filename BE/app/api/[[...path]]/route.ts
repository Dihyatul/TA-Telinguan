import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import * as XLSX from "xlsx";
import { login, signup, getAllUsers, getUserById } from "@/db/queries/auth-queries";
import { InsertUser } from "@/db/schema/user-schema";

import {
  createQuestion,
  getQuestionsByUserId,
  getAllQuestions,
  getQuestionWithAnswers,
  updateQuestion,
  deleteQuestion,
  createMultipleAnswers,
  getAnswersByQuestionId,
  getCorrectAnswer,
  updateAnswer,
  deleteAnswer,
} from "@/db/queries/question-queries";

import {
  createDocument,
  getAllDocuments,
  deleteDocument,
} from "@/db/queries/document-queries";

export async function GET(request: NextRequest) {
  const { pathname, searchParams } = new URL(request.url);
  const pathSegments = pathname.split("/").filter(Boolean);

  if (pathSegments[1] === "auth" && pathSegments[2] === "session") {
    return handleGetSession();
  }

  if (pathSegments[1] === "auth" && pathSegments.length === 2) {
    return handleGetUsers();
  }

  if (pathSegments[1] === "documents" && pathSegments.length === 2) {
    return handleGetDocuments();
  }

  if (pathSegments[1] === "documents" && pathSegments[2] === "download") {
    return handleDownloadDocument(searchParams);
  }

  if (pathSegments[1] === "questions" && pathSegments.length === 2) {
    return handleGetQuestions(searchParams);
  }

  if (pathSegments[1] === "questions" && pathSegments.length === 3) {
    return handleGetQuestion(pathSegments[2]);
  }

  if (
    pathSegments[1] === "questions" &&
    pathSegments[3] === "answers" &&
    pathSegments.length === 4
  ) {
    return handleGetAnswers(pathSegments[2], searchParams);
  }

  return NextResponse.json({ error: "Not found" }, { status: 404 });
}

export async function POST(request: NextRequest) {
  const { pathname, searchParams } = new URL(request.url);
  const pathSegments = pathname.split("/").filter(Boolean);
  const action = searchParams.get("action");

  if (pathSegments[1] === "auth" && pathSegments.length === 2) {
    if (action === "login") return handleLogin(request);
    if (action === "signup") return handleSignup(request);
    if (action === "logout") return handleLogout(request);
  }

  if (pathSegments[1] === "admin" && pathSegments[2] === "questions") {
    return handleAdminCreateQuestion(request);
  }

  if (pathSegments[1] === "documents" && pathSegments.length === 2) {
    return handleCreateDocumentMetadata(request);
  }

  if (pathSegments[1] === "documents" && pathSegments[2] === "upload") {
    return handleUploadDocument(request);
  }

  if (pathSegments[1] === "documents" && pathSegments[2] === "convert-quiz") {
  return handleConvertDocumentToQuiz(request);
  }

  if (pathSegments[1] === "questions" && pathSegments.length === 2) {
    return handleCreateQuestion(request);
  }

  if (
    pathSegments[1] === "questions" &&
    pathSegments[3] === "answers" &&
    pathSegments.length === 4
  ) {
    return handleCreateAnswers(request, pathSegments[2]);
  }

  return NextResponse.json({ error: "Not found" }, { status: 404 });
}

export async function PUT(request: NextRequest) {
  const { pathname } = new URL(request.url);
  const pathSegments = pathname.split("/").filter(Boolean);

  if (pathSegments[1] === "questions" && pathSegments.length === 3) {
    return handleUpdateQuestion(request, pathSegments[2]);
  }

  if (pathSegments[1] === "answers" && pathSegments.length === 3) {
    return handleUpdateAnswer(request, pathSegments[2]);
  }

  return NextResponse.json({ error: "Not found" }, { status: 404 });
}

export async function DELETE(request: NextRequest) {
  const { pathname } = new URL(request.url);
  const pathSegments = pathname.split("/").filter(Boolean);

  if (pathSegments[1] === "questions" && pathSegments.length === 3) {
    return handleDeleteQuestion(pathSegments[2]);
  }

  if (pathSegments[1] === "answers" && pathSegments.length === 3) {
    return handleDeleteAnswer(pathSegments[2]);
  }

  if (pathSegments[1] === "documents" && pathSegments.length === 3) {
  return handleDeleteDocument(pathSegments[2]);
  }

  return NextResponse.json({ error: "Not found" }, { status: 404 });
}

async function handleLogin(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Missing required fields: email, password" },
        { status: 400 }
      );
    }

    const user = await login(email, password);
    const response = NextResponse.json(
      {
        success: true,
        message: "Login successful",
        user: { ...user, password: "***" },
      },
      { status: 200 }
    );

    response.cookies.set({
      name: "session",
      value: user.id,
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      sameSite: "lax",
    });

    return response;
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Login failed" },
      { status: 401 }
    );
  }
}

async function handleSignup(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, name, instansi, nimNisn } = body;

    if (!email || !password || !name) {
      return NextResponse.json(
        { error: "Missing required fields: email, password, name" },
        { status: 400 }
      );
    }

    const user = await signup({
      email,
      password,
      name,
      instansi,
      nimNisn,   
    });

    const response = NextResponse.json(
      {
        success: true,
        message: "Signup successful",
        user: { ...user, password: "***" },
      },
      { status: 201 }
    );

    response.cookies.set({
      name: "session",
      value: user.id,
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      sameSite: "lax",
    });

    return response;
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Signup failed" },
      { status: 400 }
    );
  }
}

async function handleLogout(request: NextRequest) {
  try {
    const response = NextResponse.json(
      { success: true, message: "Logged out" },
      { status: 200 }
    );

    response.cookies.set({
      name: "session",
      value: "",
      httpOnly: true,
      path: "/",
      maxAge: 0,
      sameSite: "lax",
    });

    return response;
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Logout failed" },
      { status: 400 }
    );
  }
}

async function handleGetUsers() {
  try {
    const users = await getAllUsers();
    return NextResponse.json(
      {
        success: true,
        message: "Users retrieved",
        users,
      },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to get users" },
      { status: 500 }
    );
  }
}

async function handleGetSession() {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get('session')?.value;

    if (!sessionId) {
      return NextResponse.json({ success: true, user: null }, { status: 200 });
    }

    const user = await getUserById(sessionId);
    if (!user) {
      return NextResponse.json({ success: true, user: null }, { status: 200 });
    }

    return NextResponse.json(
      { success: true, user: { ...user, password: undefined } },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to get session' },
      { status: 500 }
    );
  }
}

async function handleCreateQuestion(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, text, description } = body;

    if (!userId || !text) {
      return NextResponse.json(
        { error: "userId and text are required" },
        { status: 400 }
      );
    }

    const question = await createQuestion({
      userId,
      text,
      description,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Question created",
        question,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to create question" },
      { status: 500 }
    );
  }
}

async function handleGetQuestions(searchParams: URLSearchParams) {
  try {
    const userId = searchParams.get("userId");

    let questions;
    if (userId) {
      questions = await getQuestionsByUserId(userId);
    } else {
      questions = await getAllQuestions();
    }

    return NextResponse.json(
      {
        success: true,
        message: "Questions retrieved",
        questions,
      },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to get questions" },
      { status: 500 }
    );
  }
}

async function handleGetQuestion(id: string) {
  try {
    const question = await getQuestionWithAnswers(id);

    if (!question) {
      return NextResponse.json(
        { error: "Question not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Question retrieved",
        question,
        answers: question.answers,
      },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to get question" },
      { status: 500 }
    );
  }
}

async function handleUpdateQuestion(request: NextRequest, id: string) {
  try {
    const body = await request.json();
    const { text, description } = body;

    const question = await updateQuestion(id, {
      text,
      description,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Question updated",
        question,
      },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to update question" },
      { status: 500 }
    );
  }
}

async function handleDeleteQuestion(id: string) {
  try {
    await deleteQuestion(id);

    return NextResponse.json(
      {
        success: true,
        message: "Question deleted",
      },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to delete question" },
      { status: 500 }
    );
  }
}

async function handleCreateAnswers(request: NextRequest, questionId: string) {
  try {
    const body = await request.json();
    const { answers } = body;

    if (!Array.isArray(answers) || answers.length === 0) {
      return NextResponse.json(
        { error: "answers must be a non-empty array" },
        { status: 400 }
      );
    }

    for (const answer of answers) {
      if (!answer.text) {
        return NextResponse.json(
          { error: "Each answer must have a text field" },
          { status: 400 }
        );
      }
    }

    const answersWithQuestionId = answers.map((answer: any) => ({
      ...answer,
      questionId,
      isCorrect: answer.isCorrect ? 1 : 0,
    }));

    const createdAnswers = await createMultipleAnswers(answersWithQuestionId);

    return NextResponse.json(
      {
        success: true,
        message: "Answers created",
        answers: createdAnswers,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to create answers" },
      { status: 500 }
    );
  }
}

async function handleGetAnswers(
  questionId: string,
  searchParams: URLSearchParams
) {
  try {
    const correctOnly = searchParams.get("correctOnly") === "true";

    if (correctOnly) {
      const correctAnswer = await getCorrectAnswer(questionId);
      return NextResponse.json(
        {
          success: true,
          message: "Correct answer retrieved",
          answer: correctAnswer,
        },
        { status: 200 }
      );
    }

    const answers = await getAnswersByQuestionId(questionId);

    return NextResponse.json(
      {
        success: true,
        message: "Answers retrieved",
        answers,
      },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to get answers" },
      { status: 500 }
    );
  }
}

async function handleUpdateAnswer(request: NextRequest, id: string) {
  try {
    const body = await request.json();
    const { text, isCorrect } = body;

    const answer = await updateAnswer(id, {
      text,
      isCorrect: isCorrect ? 1 : 0,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Answer updated",
        answer,
      },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to update answer" },
      { status: 500 }
    );
  }
}

async function handleDeleteAnswer(id: string) {
  try {
    await deleteAnswer(id);

    return NextResponse.json(
      {
        success: true,
        message: "Answer deleted",
      },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to delete answer" },
      { status: 500 }
    );
  }
}

async function handleCreateDocumentMetadata(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, fileName, filePath, fileType, fileSize, uploadedBy } = body;

    if (!title || !fileName || !filePath) {
      return NextResponse.json(
        { error: "title, fileName, and filePath are required" },
        { status: 400 }
      );
    }

    const document = await createDocument({
      title,
      fileName,
      filePath,
      fileType,
      fileSize,
      uploadedBy,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Document created successfully",
        document,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to create document" },
      { status: 500 }
    );
  }
}

async function handleGetDocuments() {
  try {
    const documents = await getAllDocuments();

    return NextResponse.json(
      {
        success: true,
        message: "Documents retrieved successfully",
        documents,
      },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to get documents" },
      { status: 500 }
    );
  }
}

async function handleDownloadDocument(searchParams: URLSearchParams) {
  try {
    const filePath = searchParams.get("path");

    if (!filePath) {
      return NextResponse.json(
        { error: "File path is required" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        downloadUrl: filePath,
      },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to get download URL" },
      { status: 500 }
    );
  }
}

async function handleUploadDocument(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const title = formData.get("title") as string;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    if (!title) {
      return NextResponse.json(
        { error: "Title is required" },
        { status: 400 }
      );
    }

    const allowedExtensions = [".docx", ".xlsx", ".xls"];
    const fileExtension = file.name
      .toLowerCase()
      .substring(file.name.lastIndexOf("."));

    if (!allowedExtensions.includes(fileExtension)) {
      return NextResponse.json(
        { error: "Only .docx, .xlsx, and .xls files are allowed" },
        { status: 400 }
      );
    }

    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: "File size must be less than 10MB" },
        { status: 400 }
      );
    }

    const fileExt = file.name.split(".").pop();
    const timestamp = Date.now();
    const randomId = crypto.randomUUID().slice(0, 8);
    const fileName = `${timestamp}-${randomId}.${fileExt}`;
    
    const uploadDir = join(process.cwd(), "public", "documents");
    await mkdir(uploadDir, { recursive: true });

    const filePath = join(uploadDir, fileName);
    const fileBuffer = await file.arrayBuffer();
    await writeFile(filePath, Buffer.from(fileBuffer));

    const cookieStore = await cookies();
    const sessionId = cookieStore.get("session")?.value;

    if (!sessionId) {
    return NextResponse.json(
    { error: "Please login first" },
    { status: 401 }
    );
   }

let importedQuestions = 0;

if (fileExtension === ".xlsx" || fileExtension === ".xls") {
  const workbook = XLSX.read(Buffer.from(fileBuffer), { type: "buffer" });

  for (const sheetName of workbook.SheetNames) {
    if (sheetName.startsWith("TEXT")) continue;

    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json<any>(sheet);

    for (const row of rows) {
      const questionText = String(row["Question Stem"] || "").trim();
      const correctAnswer = String(row["Correct Answer"] || "").trim();

      if (!questionText || !correctAnswer) continue;

      const question = await createQuestion({
        userId: sessionId,
        text: questionText,
        description: sheetName,
      });

      const answers = [
        { text: correctAnswer, isCorrect: 1 },
        { text: String(row["Distractor 1"] || "").trim(), isCorrect: 0 },
        { text: String(row["Distractor 2"] || "").trim(), isCorrect: 0 },
        { text: String(row["Distractor 3"] || "").trim(), isCorrect: 0 },
      ].filter((answer) => answer.text);

      answers.sort(() => Math.random() - 0.5);

      await createMultipleAnswers(
        answers.map((answer) => ({
          questionId: question.id,
          text: answer.text,
          isCorrect: answer.isCorrect,
        }))
      );

      importedQuestions++;
    }
  }
}

    let fileType = "application/octet-stream";
    if (fileExtension === ".docx") {
      fileType =
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    } else if (fileExtension === ".xlsx") {
      fileType =
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    } else if (fileExtension === ".xls") {
      fileType = "application/vnd.ms-excel";
    }

    const document = await createDocument({
      title,
      fileName: file.name,
      filePath: `/documents/${fileName}`,
      fileType,
      fileSize: file.size,
      uploadedBy: sessionId,
    });

    return NextResponse.json(
      {
        success: true,
        message:
       importedQuestions > 0
      ? `Document uploaded and ${importedQuestions} questions imported`
      : "Document uploaded successfully",
        document,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to upload document" },
      { status: 500 }
    );
  }
}

async function handleAdminCreateQuestion(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get("session")?.value;

    if (!sessionId) {
      return NextResponse.json(
        { error: "Unauthorized - No session" },
        { status: 401 }
      );
    }

    const user = await getUserById(sessionId);

    if (!user || user.role !== "admin") {
      return NextResponse.json(
        { error: "Unauthorized - Admin access required" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { text, description, answers } = body;

    if (!text || !answers || !Array.isArray(answers)) {
      return NextResponse.json(
        { error: "text and answers array are required" },
        { status: 400 }
      );
    }

    const question = await createQuestion({
      userId: sessionId,
      text,
      description: description || "",
    });

    const createdAnswers = await createMultipleAnswers(
      answers.map((answer: any) => ({
        questionId: question.id,
        text: answer.text,
        isCorrect: answer.isCorrect ? 1 : 0,
      }))
    );

    return NextResponse.json(
      {
        success: true,
        message: "Question and answers created",
        question,
        answers: createdAnswers,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to create question" },
      { status: 500 }
    );
  }
}

async function handleConvertDocumentToQuiz(request: NextRequest) {
  try {
    const { filePath } = await request.json();

    const cookieStore = await cookies();
    const sessionId = cookieStore.get("session")?.value;

    if (!sessionId) {
      return NextResponse.json({ error: "Please login first" }, { status: 401 });
    }

    if (!filePath) {
      return NextResponse.json({ error: "filePath required" }, { status: 400 });
    }

    const fullPath = join(process.cwd(), "public", filePath);
    const workbook = XLSX.readFile(fullPath);

    let imported = 0;

    for (const sheetName of workbook.SheetNames) {
      if (sheetName.startsWith("TEXT")) continue;

      const sheet = workbook.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json<any>(sheet);

      for (const row of rows) {
        const questionText = String(row["Question Stem"] || "").trim();
        const correctAnswer = String(row["Correct Answer"] || "").trim();

        if (!questionText || !correctAnswer) continue;

        const question = await createQuestion({
          userId: sessionId,
          text: questionText,
          description: sheetName,
        });

        const answers = [
          { text: correctAnswer, isCorrect: 1 },
          { text: String(row["Distractor 1"] || "").trim(), isCorrect: 0 },
          { text: String(row["Distractor 2"] || "").trim(), isCorrect: 0 },
          { text: String(row["Distractor 3"] || "").trim(), isCorrect: 0 },
        ].filter((a) => a.text);

        answers.sort(() => Math.random() - 0.5);

        await createMultipleAnswers(
          answers.map((answer) => ({
            questionId: question.id,
            text: answer.text,
            isCorrect: answer.isCorrect,
          }))
        );

        imported++;
      }
    }

    return NextResponse.json({
      success: true,
      message: `${imported} questions imported successfully`,
      imported,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to convert document to quiz" },
      { status: 500 }
    );
  }
}

async function handleDeleteDocument(id: string) {
  try {
    await deleteDocument(id);

    return NextResponse.json({
      success: true,
      message: "Document deleted successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to delete document" },
      { status: 500 }
    );
  }
}