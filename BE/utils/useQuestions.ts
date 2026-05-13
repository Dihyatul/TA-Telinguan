import { useState, useCallback } from "react";

interface Question {
  id: string;
  userId: string;
  text: string;
  description?: string;
  createdAt: number;
  updatedAt: number;
}

interface Answer {
  id: string;
  questionId: string;
  text: string;
  isCorrect: number;
  createdAt: number;
}

interface QuestionWithAnswers extends Question {
  answers: Answer[];
}

export function useQuestions() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createQuestion = useCallback(
    async (userId: string, text: string, description?: string) => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch("/api/questions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId, text, description }),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || "Failed to create question");
        }

        const data = await response.json();
        return data.question;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const getQuestion = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/questions/${id}`);

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to get question");
      }

      const data = await response.json();
      return data.question as QuestionWithAnswers;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getUserQuestions = useCallback(async (userId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/questions?userId=${userId}`);

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to get questions");
      }

      const data = await response.json();
      return data.questions as Question[];
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateQuestion = useCallback(
    async (id: string, text?: string, description?: string) => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/questions/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, description }),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || "Failed to update question");
        }

        const data = await response.json();
        return data.question;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const deleteQuestion = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/questions/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to delete question");
      }

      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const addAnswers = useCallback(
    async (
      questionId: string,
      answers: Array<{ text: string; isCorrect: boolean }>
    ) => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/questions/${questionId}/answers`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers }),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || "Failed to add answers");
        }

        const data = await response.json();
        return data.answers as Answer[];
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const getAnswers = useCallback(
    async (questionId: string, correctOnly = false) => {
      setLoading(true);
      setError(null);
      try {
        const url = `/api/questions/${questionId}/answers${
          correctOnly ? "?correctOnly=true" : ""
        }`;
        const response = await fetch(url);

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || "Failed to get answers");
        }

        const data = await response.json();
        return correctOnly ? data.answer : (data.answers as Answer[]);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const updateAnswer = useCallback(
    async (answerId: string, text?: string, isCorrect?: boolean) => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/answers/${answerId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, isCorrect }),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || "Failed to update answer");
        }

        const data = await response.json();
        return data.answer;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const deleteAnswer = useCallback(async (answerId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/answers/${answerId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to delete answer");
      }

      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    createQuestion,
    getQuestion,
    getUserQuestions,
    updateQuestion,
    deleteQuestion,
    addAnswers,
    getAnswers,
    updateAnswer,
    deleteAnswer,
  };
}
