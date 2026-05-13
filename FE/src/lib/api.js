const API_BASE = "";

export async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });
  
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || "API request failed");
  }
  
  return data;
}

export const authAPI = {
  login: (email, password) =>
    apiRequest("/api/auth?action=login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  
  signup: (userData) =>
    apiRequest("/api/auth?action=signup", {
      method: "POST",
      body: JSON.stringify(userData),
    }),
  
  logout: () =>
    apiRequest("/api/auth?action=logout", {
      method: "POST",
    }),
  
  getSession: () => apiRequest("/api/auth/session"),
};

export const questionsAPI = {
  getAll: () => apiRequest("/api/questions"),
  getByUser: (userId) => apiRequest(`/api/questions?userId=${userId}`),
  get: (id) => apiRequest(`/api/questions/${id}`),
  create: (data) =>
    apiRequest("/api/questions", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id, data) =>
    apiRequest(`/api/questions/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  delete: (id) =>
    apiRequest(`/api/questions/${id}`, {
      method: "DELETE",
    }),
  addAnswers: (questionId, answers) =>
    apiRequest(`/api/questions/${questionId}/answers`, {
      method: "POST",
      body: JSON.stringify({ answers }),
    }),
  getAnswers: (questionId, correctOnly) =>
    apiRequest(
      `/api/questions/${questionId}/answers${correctOnly ? "?correctOnly=true" : ""}`
    ),
  updateAnswer: (id, data) =>
    apiRequest(`/api/answers/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteAnswer: (id) =>
    apiRequest(`/api/answers/${id}`, {
      method: "DELETE",
    }),
};

export const documentsAPI = {
  getAll: () => apiRequest("/api/documents"),
  upload: (formData) =>
    fetch("/api/documents/upload", {
      method: "POST",
      credentials: "include",
      body: formData,
    }).then((r) => r.json()),
  convertQuiz: (filePath) =>
    apiRequest("/api/documents/convert-quiz", {
      method: "POST",
      body: JSON.stringify({ filePath }),
    }),
  delete: (id) =>
    apiRequest(`/api/documents/${id}`, {
      method: "DELETE",
    }),
};