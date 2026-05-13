'use client'

import { useEffect, useMemo, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'

type User = {
  id: string
  email: string
  name: string
  role: string
  createdAt: number
}

type Document = {
  id: string
  title: string
  fileName: string
  filePath: string
  fileType: string
  fileSize: number | null
  uploadedBy: string | null
  createdAt: number
}

type Question = {
  id: string
  text: string
  description: string
  createdAt: number
}

type Answer = {
  id: string
  text: string
  isCorrect: boolean
}

const ROUTES = ['home', 'login', 'signup', 'dashboard', 'documents', 'quiz', 'admin']

export default function AppPage() {
  const router = useRouter()
  const pathname = usePathname() || '/'
  const route = useMemo(() => {
    const segments = pathname.split('/').filter(Boolean)
    return segments[0] || 'home'
  }, [pathname])

  const [user, setUser] = useState<User | null>(null)
  const [sessionLoading, setSessionLoading] = useState(true)
  const [authError, setAuthError] = useState('')

  const [loginEmail, setLoginEmail] = useState('admin@admin')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)

  const [signupName, setSignupName] = useState('')
  const [signupEmail, setSignupEmail] = useState('')
  const [signupPassword, setSignupPassword] = useState('')
  const [signupLoading, setSignupLoading] = useState(false)

  const [documents, setDocuments] = useState<Document[]>([])
  const [documentsLoading, setDocumentsLoading] = useState(false)
  const [documentsError, setDocumentsError] = useState('')
  const [uploadingDocument, setUploadingDocument] = useState(false)
  const [documentTitle, setDocumentTitle] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [documentSuccess, setDocumentSuccess] = useState('')

  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<Answer[]>([])
  const [questionLoading, setQuestionLoading] = useState(false)
  const [quizError, setQuizError] = useState('')
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState('')
  const [showResult, setShowResult] = useState(false)
  const [score, setScore] = useState(0)

  const [adminText, setAdminText] = useState('')
  const [adminDescription, setAdminDescription] = useState('')
  const [adminAnswers, setAdminAnswers] = useState<Answer[]>([
    { id: 'a1', text: '', isCorrect: false },
    { id: 'a2', text: '', isCorrect: false },
  ])
  const [adminLoading, setAdminLoading] = useState(false)
  const [adminError, setAdminError] = useState('')
  const [adminSuccess, setAdminSuccess] = useState('')

  useEffect(() => {
    const fetchSession = async () => {
      setSessionLoading(true)
      try {
        const response = await fetch('/api/auth/session')
        const data = await response.json()

        if (response.ok && data.user) {
          setUser(data.user)
        } else {
          setUser(null)
        }
      } catch {
        setUser(null)
      } finally {
        setSessionLoading(false)
      }
    }

    fetchSession()
  }, [])

  useEffect(() => {
    if (!sessionLoading && !user && ['dashboard', 'documents', 'quiz', 'admin'].includes(route)) {
      router.push('/')
    }
  }, [router, route, sessionLoading, user])

  useEffect(() => {
    if (!sessionLoading && user && ['login', 'signup', 'home'].includes(route)) {
      router.push('/dashboard')
    }
  }, [router, route, sessionLoading, user])

  useEffect(() => {
    if (route === 'documents' && user) {
      fetchDocuments()
    }
  }, [route, user])

  useEffect(() => {
    if (route === 'quiz' && user) {
      fetchQuestions()
    }
  }, [route, user])

  const handleLoginSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setLoginLoading(true)
    setAuthError('')

    try {
      const response = await fetch('/api/auth?action=login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      })
      const data = await response.json()

      if (response.ok) {
        setUser(data.user)
        router.push('/dashboard')
      } else {
        setAuthError(data.error || 'Login failed')
      }
    } catch {
      setAuthError('Login failed')
    } finally {
      setLoginLoading(false)
    }
  }

  const handleSignupSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setSignupLoading(true)
    setAuthError('')

    try {
      const response = await fetch('/api/auth?action=signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: signupName, email: signupEmail, password: signupPassword }),
      })
      const data = await response.json()

      if (response.ok) {
        router.push('/login')
      } else {
        setAuthError(data.error || 'Signup failed')
      }
    } catch {
      setAuthError('Signup failed')
    } finally {
      setSignupLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth?action=logout', { method: 'POST' })
      if (response.ok) {
        setUser(null)
        router.push('/')
      }
    } catch {
      // ignore
    }
  }

  const fetchDocuments = async () => {
    setDocumentsLoading(true)
    setDocumentsError('')
    try {
      const response = await fetch('/api/documents')
      const data = await response.json()
      if (response.ok && data.documents) {
        setDocuments(data.documents)
      } else {
        setDocumentsError(data.error || 'Failed to load documents')
      }
    } catch {
      setDocumentsError('Failed to load documents')
    } finally {
      setDocumentsLoading(false)
    }
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) {
      setSelectedFile(null)
      return
    }

    const allowedExtensions = ['.docx', '.xlsx', '.xls']
    const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'))

    if (!allowedExtensions.includes(fileExtension)) {
      setDocumentsError('Only .docx, .xlsx, and .xls files are allowed')
      setSelectedFile(null)
      return
    }

    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      setDocumentsError('File size must be less than 10MB')
      setSelectedFile(null)
      return
    }

    setSelectedFile(file)
    setDocumentsError('')
    if (!documentTitle) {
      setDocumentTitle(file.name.replace(/\.(docx|xlsx|xls)$/i, ''))
    }
  }

  const handleUploadDocument = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!selectedFile || !documentTitle.trim()) {
      setDocumentsError('Please select a file and enter a title')
      return
    }

    setUploadingDocument(true)
    setDocumentSuccess('')
    setDocumentsError('')

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('title', documentTitle.trim())

      const response = await fetch('/api/documents/upload', {
        method: 'POST',
        body: formData,
      })
      const data = await response.json()

      if (response.ok) {
        setDocumentSuccess('Document uploaded successfully!')
        setSelectedFile(null)
        setDocumentTitle('')
        const fileInput = document.getElementById('file-input') as HTMLInputElement
        if (fileInput) fileInput.value = ''
        fetchDocuments()
      } else {
        setDocumentsError(data.error || 'Failed to upload document')
      }
    } catch {
      setDocumentsError('Failed to upload document')
    } finally {
      setUploadingDocument(false)
    }
  }

  const handleDownloadDocument = async (filePath: string) => {
    try {
      const response = await fetch(`/api/documents/download?path=${encodeURIComponent(filePath)}`)
      const data = await response.json()
      if (response.ok && data.downloadUrl) {
        window.open(data.downloadUrl, '_blank')
      } else {
        setDocumentsError(data.error || 'Failed to get download link')
      }
    } catch {
      setDocumentsError('Failed to get download link')
    }
  }
  const handleConvertToQuiz = async (filePath: string) => {
  try {
    const response = await fetch('/api/documents/convert-quiz', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filePath }),
    })

    const data = await response.json()

    if (response.ok) {
      setDocumentSuccess(data.message || 'Excel converted to quiz successfully!')
      fetchQuestions()
    } else {
      setDocumentsError(data.error || 'Failed to convert Excel to quiz')
    }
  } catch {
    setDocumentsError('Failed to convert Excel to quiz')
  }
}

const handleDeleteDocument = async (id: string) => {
  const confirmDelete = confirm('Delete this document?')
  if (!confirmDelete) return

  try {
    const response = await fetch(`/api/documents/${id}`, {
      method: 'DELETE',
    })

    const data = await response.json()

    if (response.ok) {
      setDocumentSuccess('Document deleted successfully!')
      fetchDocuments()
    } else {
      setDocumentsError(data.error || 'Failed to delete document')
    }
  } catch {
    setDocumentsError('Failed to delete document')
  }
}

  const fetchQuestions = async () => {
    setQuestionLoading(true)
    setQuizError('')
    try {
      const response = await fetch('/api/questions')
      const data = await response.json()
      if (response.ok && data.questions) {
        setQuestions(data.questions)
        setCurrentQuestionIndex(0)
        setShowResult(false)
        setScore(0)
        setSelectedAnswer('')
        if (data.questions.length > 0) {
          fetchAnswers(data.questions[0].id)
        }
      } else {
        setQuizError(data.error || 'Failed to load questions')
      }
    } catch {
      setQuizError('Failed to load questions')
    } finally {
      setQuestionLoading(false)
    }
  }

  const fetchAnswers = async (questionId: string) => {
    try {
      const response = await fetch(`/api/questions/${questionId}`)
      const data = await response.json()
      if (response.ok && data.answers) {
        setAnswers(data.answers)
      }
    } catch {
      setAnswers([])
    }
  }

  const handleAnswerSelect = (answerId: string) => {
    setSelectedAnswer(answerId)
  }

  const handleNextQuestion = async () => {
    if (!selectedAnswer) return

    const selection = answers.find((answer) => answer.id === selectedAnswer)
    if (selection?.isCorrect) {
      setScore((prev) => prev + 1)
    }

    const nextIndex = currentQuestionIndex + 1
    if (nextIndex < questions.length) {
      setCurrentQuestionIndex(nextIndex)
      setSelectedAnswer('')
      await fetchAnswers(questions[nextIndex].id)
    } else {
      setShowResult(true)
    }
  }

  const handleRestartQuiz = () => {
    setCurrentQuestionIndex(0)
    setSelectedAnswer('')
    setShowResult(false)
    setScore(0)
    if (questions.length > 0) {
      fetchAnswers(questions[0].id)
    }
  }

  const handleAdminAnswerChange = (index: number, field: 'text' | 'isCorrect', value: string | boolean) => {
    setAdminAnswers((prev) =>
      prev.map((answer, idx) =>
        idx === index ? { ...answer, [field]: value } : answer
      )
    )
  }

  const handleAddAdminAnswer = () => {
    setAdminAnswers((prev) => [...prev, { id: `a${prev.length + 1}`, text: '', isCorrect: false }])
  }

  const handleCreateAdminQuestion = async (event: React.FormEvent) => {
    event.preventDefault()
    setAdminLoading(true)
    setAdminError('')
    setAdminSuccess('')

    const validAnswers = adminAnswers.filter((answer) => answer.text.trim())
    if (adminText.trim().length === 0) {
      setAdminError('Question text is required')
      setAdminLoading(false)
      return
    }
    if (validAnswers.length < 2) {
      setAdminError('At least 2 answers are required')
      setAdminLoading(false)
      return
    }
    if (!validAnswers.some((answer) => answer.isCorrect)) {
      setAdminError('At least one answer must be marked correct')
      setAdminLoading(false)
      return
    }

    try {
      const response = await fetch('/api/admin/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: adminText, description: adminDescription, answers: validAnswers }),
      })
      const data = await response.json()
      if (response.ok) {
        setAdminSuccess('Question created successfully!')
        setAdminText('')
        setAdminDescription('')
        setAdminAnswers([
          { id: 'a1', text: '', isCorrect: false },
          { id: 'a2', text: '', isCorrect: false },
        ])
      } else {
        setAdminError(data.error || 'Failed to create question')
      }
    } catch {
      setAdminError('Failed to create question')
    } finally {
      setAdminLoading(false)
    }
  }

  if (sessionLoading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <p>Loading session…</p>
      </div>
    )
  }

  const navLink = (path: string, label: string) => (
    <button
      onClick={() => router.push(path)}
      style={{
        padding: '0.75rem 1rem',
        backgroundColor: '#0070f3',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
      }}
    >
      {label}
    </button>
  )

  const pageContent = () => {
    switch (route) {
      case 'login':
        return (
          <div style={{ padding: '2rem', fontFamily: 'Arial, sans-serif', maxWidth: '420px', margin: '0 auto' }}>
            <h1>Login</h1>
            <form onSubmit={handleLoginSubmit}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>Email:</label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ccc', borderRadius: '4px' }}
                />
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>Password:</label>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ccc', borderRadius: '4px' }}
                />
              </div>
              {authError && <p style={{ color: 'red', marginBottom: '1rem' }}>{authError}</p>}
              <button
                type="submit"
                disabled={loginLoading}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  backgroundColor: loginLoading ? '#ccc' : '#0070f3',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: loginLoading ? 'not-allowed' : 'pointer',
                }}
              >
                {loginLoading ? 'Logging in…' : 'Login'}
              </button>
            </form>
            <p style={{ marginTop: '1rem', textAlign: 'center' }}>
              Don't have an account?{' '}
              <button
                onClick={() => router.push('/signup')}
                style={{ background: 'none', color: '#0070f3', border: 'none', cursor: 'pointer', textDecoration: 'underline', padding: 0 }}
              >
                Sign up
              </button>
            </p>
          </div>
        )
      case 'signup':
        return (
          <div style={{ padding: '2rem', fontFamily: 'Arial, sans-serif', maxWidth: '420px', margin: '0 auto' }}>
            <h1>Sign Up</h1>
            <form onSubmit={handleSignupSubmit}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>Name:</label>
                <input
                  type="text"
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  required
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ccc', borderRadius: '4px' }}
                />
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>Email:</label>
                <input
                  type="email"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  required
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ccc', borderRadius: '4px' }}
                />
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>Password:</label>
                <input
                  type="password"
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  minLength={6}
                  required
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ccc', borderRadius: '4px' }}
                />
              </div>
              {authError && <p style={{ color: 'red', marginBottom: '1rem' }}>{authError}</p>}
              <button
                type="submit"
                disabled={signupLoading}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  backgroundColor: signupLoading ? '#ccc' : '#28a745',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: signupLoading ? 'not-allowed' : 'pointer',
                }}
              >
                {signupLoading ? 'Signing up…' : 'Sign Up'}
              </button>
            </form>
            <p style={{ marginTop: '1rem', textAlign: 'center' }}>
              Already have an account?{' '}
              <button
                onClick={() => router.push('/login')}
                style={{ background: 'none', color: '#0070f3', border: 'none', cursor: 'pointer', textDecoration: 'underline', padding: 0 }}
              >
                Login
              </button>
            </p>
          </div>
        )
      case 'dashboard':
        return (
          <div style={{ padding: '2rem', fontFamily: 'Arial, sans-serif', maxWidth: '1000px', margin: '0 auto' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid #eee', paddingBottom: '1rem' }}>
              <h1>Dashboard</h1>
              <button
                onClick={handleLogout}
                style={{ padding: '0.6rem 1rem', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
              >
                Logout
              </button>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
              <div style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '1.5rem', backgroundColor: '#f9f9f9' }}>
                <h2 style={{ marginTop: 0 }}>👤 Profile</h2>
                <p><strong>Name:</strong> {user?.name}</p>
                <p><strong>Email:</strong> {user?.email}</p>
                <p><strong>Joined:</strong> {user ? new Date(user.createdAt * 1000).toLocaleDateString() : ''}</p>
              </div>

              <div style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '1.5rem', backgroundColor: '#fff5ee' }}>
                <h2 style={{ marginTop: 0 }}>📄 Documents</h2>
                <p>Upload and manage your documents.</p>
                <button onClick={() => router.push('/documents')} style={{ padding: '0.75rem', backgroundColor: '#17a2b8', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                  Manage Documents
                </button>
              </div>

              <div style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '1.5rem', backgroundColor: '#f0f8ff' }}>
                <h2 style={{ marginTop: 0 }}>📊 Quiz</h2>
                <p>Take the quiz and track your score.</p>
                <button onClick={() => router.push('/quiz')} style={{ padding: '0.75rem', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                  Start Quiz
                </button>
              </div>

              <div style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '1.5rem', backgroundColor: '#e9f9ee' }}>
                <h2 style={{ marginTop: 0 }}>⚙️ Quick Actions</h2>
                <button onClick={() => router.push('/dashboard')} style={{ width: '100%', padding: '0.75rem', marginBottom: '0.75rem', backgroundColor: '#0070f3', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                  Refresh Dashboard
                </button>
                {user?.role === 'admin' && (
                  <button onClick={() => router.push('/admin')} style={{ width: '100%', padding: '0.75rem', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                    Admin Panel
                  </button>
                )}
              </div>
            </div>
          </div>
        )
      case 'documents':
        return (
          <div style={{ padding: '2rem', fontFamily: 'Arial, sans-serif', maxWidth: '1100px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h1>Document Management</h1>
              <button onClick={() => router.push('/dashboard')} style={{ padding: '0.75rem 1rem', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                Back to Dashboard
              </button>
            </div>

            {(documentsError || documentSuccess) && (
              <div style={{ marginBottom: '1rem' }}>
                {documentsError && <div style={{ padding: '1rem', backgroundColor: '#f8d7da', color: '#721c24', borderRadius: '4px' }}>{documentsError}</div>}
                {documentSuccess && <div style={{ padding: '1rem', backgroundColor: '#d4edda', color: '#155724', borderRadius: '4px' }}>{documentSuccess}</div>}
              </div>
            )}

            <form onSubmit={handleUploadDocument} style={{ marginBottom: '2rem', backgroundColor: '#f8f9fa', border: '1px solid #dee2e6', borderRadius: '8px', padding: '1.5rem' }}>
              <h2>Upload New Document</h2>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>Title *</label>
                <input
                  value={documentTitle}
                  onChange={(e) => setDocumentTitle(e.target.value)}
                  required
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ccc', borderRadius: '4px' }}
                />
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>File *</label>
                <input
                  id="file-input"
                  type="file"
                  accept=".docx,.xlsx,.xls"
                  onChange={handleFileSelect}
                  required
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ccc', borderRadius: '4px' }}
                />
              </div>
              <button type="submit" disabled={uploadingDocument} style={{
                padding: '0.75rem 1rem',
                backgroundColor: uploadingDocument ? '#ccc' : '#17a2b8',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: uploadingDocument ? 'not-allowed' : 'pointer'
              }}>
                {uploadingDocument ? 'Uploading…' : 'Upload Document'}
              </button>
            </form>

            <section>
              <h2>Available Documents</h2>
              {documentsLoading ? (
                <p>Loading documents…</p>
              ) : documents.length === 0 ? (
                <p>No documents uploaded yet.</p>
              ) : (
                <div style={{ display: 'grid', gap: '1rem' }}>
                  {documents.map((document) => (
                    <div key={document.id} style={{ padding: '1rem', borderRadius: '8px', border: '1px solid #ddd', backgroundColor: '#fff' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <h3 style={{ margin: 0 }}>{document.title}</h3>
                          <p style={{ margin: '0.5rem 0 0', color: '#555' }}>{document.fileName}</p>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
  <button
    onClick={() => handleDownloadDocument(document.filePath)}
    style={{ padding: '0.5rem 0.75rem', backgroundColor: '#0070f3', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
  >
    Download
  </button>

  {(document.fileName.endsWith('.xlsx') || document.fileName.endsWith('.xls')) && (
    <button
      onClick={() => handleConvertToQuiz(document.filePath)}
      style={{ padding: '0.5rem 0.75rem', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
    >
      Convert to Quiz
    </button>
  )}

  <button
    onClick={() => handleDeleteDocument(document.id)}
    style={{ padding: '0.5rem 0.75rem', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
  >
    Delete
  </button>
</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )
      case 'quiz':
        if (questionLoading) {
          return (
            <div style={{ padding: '2rem', textAlign: 'center' }}>
              <p>Loading quiz…</p>
            </div>
          )
        }

        if (quizError) {
          return (
            <div style={{ padding: '2rem', textAlign: 'center' }}>
              <p style={{ color: 'red' }}>{quizError}</p>
              <button onClick={() => router.push('/dashboard')} style={{ padding: '0.75rem 1rem', backgroundColor: '#0070f3', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                Back to Dashboard
              </button>
            </div>
          )
        }

        if (questions.length === 0) {
          return (
            <div style={{ padding: '2rem', textAlign: 'center' }}>
              <h2>No questions available</h2>
              <button onClick={() => router.push('/dashboard')} style={{ padding: '0.75rem 1rem', backgroundColor: '#0070f3', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                Back to Dashboard
              </button>
            </div>
          )
        }

        if (showResult) {
          const percentage = Math.round((score / questions.length) * 100)
          return (
            <div style={{ padding: '2rem', fontFamily: 'Arial, sans-serif', maxWidth: '700px', margin: '0 auto' }}>
              <h1>Quiz Complete! 🎉</h1>
              <div style={{ padding: '2rem', borderRadius: '8px', backgroundColor: '#f8f9fa', border: '1px solid #28a745', marginBottom: '2rem' }}>
                <h2>Your Score</h2>
                <p style={{ fontSize: '2rem', margin: '1rem 0' }}>{score}/{questions.length}</p>
                <p>{percentage}% correct</p>
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                <button onClick={handleRestartQuiz} style={{ padding: '0.75rem 1.5rem', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                  Retry Quiz
                </button>
                <button onClick={() => router.push('/dashboard')} style={{ padding: '0.75rem 1.5rem', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                  Dashboard
                </button>
              </div>
            </div>
          )
        }

        const currentQuestion = questions[currentQuestionIndex]
        return (
          <div style={{ padding: '2rem', fontFamily: 'Arial, sans-serif', maxWidth: '900px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h1>Quiz</h1>
              <button onClick={() => router.push('/dashboard')} style={{ padding: '0.75rem 1rem', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                Exit
              </button>
            </div>
            <div style={{ backgroundColor: '#f8f9fa', borderRadius: '8px', border: '1px solid #dee2e6', padding: '1.5rem' }}>
              <div style={{ marginBottom: '1rem' }}>
                <strong>Question {currentQuestionIndex + 1} of {questions.length}</strong>
              </div>
              <h2>{currentQuestion.text}</h2>
              {currentQuestion.description && <p style={{ color: '#555' }}>{currentQuestion.description}</p>}
              <div style={{ marginTop: '1.5rem', display: 'grid', gap: '1rem' }}>
                {answers.map((answer) => (
                  <button
                    key={answer.id}
                    onClick={() => handleAnswerSelect(answer.id)}
                    style={{
                      padding: '1rem',
                      width: '100%',
                      textAlign: 'left',
                      backgroundColor: selectedAnswer === answer.id ? '#0070f3' : '#fff',
                      color: selectedAnswer === answer.id ? 'white' : '#333',
                      border: '1px solid #ccc',
                      borderRadius: '8px',
                      cursor: 'pointer'
                    }}
                  >
                    {answer.text}
                  </button>
                ))}
              </div>
              <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
                <button
                  disabled={!selectedAnswer}
                  onClick={handleNextQuestion}
                  style={{ padding: '0.75rem 1.5rem', backgroundColor: '#0070f3', color: 'white', border: 'none', borderRadius: '4px', cursor: selectedAnswer ? 'pointer' : 'not-allowed' }}
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )
      case 'admin':
        if (!user || user.role !== 'admin') {
          return (
            <div style={{ padding: '2rem', textAlign: 'center' }}>
              <h2>Admin access required</h2>
              <button onClick={() => router.push('/dashboard')} style={{ padding: '0.75rem 1rem', backgroundColor: '#0070f3', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                Back to Dashboard
              </button>
            </div>
          )
        }

        return (
          <div style={{ padding: '2rem', fontFamily: 'Arial, sans-serif', maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h1>Admin Panel</h1>
              <button onClick={() => router.push('/dashboard')} style={{ padding: '0.75rem 1rem', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                Dashboard
              </button>
            </div>
            {(adminError || adminSuccess) && (
              <div style={{ marginBottom: '1rem' }}>
                {adminError && <div style={{ padding: '1rem', backgroundColor: '#f8d7da', color: '#721c24', borderRadius: '4px' }}>{adminError}</div>}
                {adminSuccess && <div style={{ padding: '1rem', backgroundColor: '#d4edda', color: '#155724', borderRadius: '4px' }}>{adminSuccess}</div>}
              </div>
            )}
            <form onSubmit={handleCreateAdminQuestion} style={{ backgroundColor: '#f8f9fa', border: '1px solid #dee2e6', borderRadius: '8px', padding: '1.5rem' }}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>Question Text</label>
                <textarea
                  value={adminText}
                  onChange={(e) => setAdminText(e.target.value)}
                  required
                  rows={4}
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ccc', borderRadius: '4px' }}
                />
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>Description</label>
                <textarea
                  value={adminDescription}
                  onChange={(e) => setAdminDescription(e.target.value)}
                  rows={3}
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid #ccc', borderRadius: '4px' }}
                />
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem' }}>Answers</label>
                {adminAnswers.map((answer, index) => (
                  <div key={answer.id} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '0.75rem', marginBottom: '0.75rem' }}>
                    <input
                      value={answer.text}
                      onChange={(e) => handleAdminAnswerChange(index, 'text', e.target.value)}
                      placeholder={`Answer ${index + 1}`}
                      style={{ padding: '0.75rem', border: '1px solid #ccc', borderRadius: '4px', width: '100%' }}
                    />
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input
                        type="checkbox"
                        checked={answer.isCorrect}
                        onChange={(e) => handleAdminAnswerChange(index, 'isCorrect', e.target.checked)}
                      />
                      Correct
                    </label>
                  </div>
                ))}
              </div>
              <button type="button" onClick={handleAddAdminAnswer} style={{ marginBottom: '1rem', padding: '0.75rem 1rem', backgroundColor: '#17a2b8', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                Add Answer
              </button>
              <div>
                <button type="submit" disabled={adminLoading} style={{ padding: '0.75rem 1rem', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: adminLoading ? 'not-allowed' : 'pointer' }}>
                  {adminLoading ? 'Saving…' : 'Create Question'}
                </button>
              </div>
            </form>
          </div>
        )
      default:
        return (
          <div style={{ padding: '2rem', fontFamily: 'Arial, sans-serif', maxWidth: '650px', margin: '0 auto', textAlign: 'center' }}>
            <h1>Welcome to PTA Backend</h1>
            <p>Use the buttons below to log in or sign up.</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap', marginTop: '2rem' }}>
              {navLink('/login', 'Login')}
              {navLink('/signup', 'Sign Up')}
            </div>
          </div>
        )
    }
  }

  return (
    <div>
      {pageContent()}
    </div>
  )
}
