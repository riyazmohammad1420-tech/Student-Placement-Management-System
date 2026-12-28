
import { useState, useEffect } from 'react'
import './App.css'

import StudentLogin from './pages/StudentLogin'
import AdminLogin from './pages/AdminLogin'
import StudentRegister from './pages/StudentRegister'
import StudentDashboard from './pages/StudentDashboard'
import AdminDashboard from './pages/AdminDashboard'

import API_BASE_URL from './config/api'

const STUDENT_PROFILE_API =
  `${API_BASE_URL}/api/students/profile`

function App() {

  const [page, setPage] = useState('home')

  // Check whether a student session is being restored
  const [isCheckingSession, setIsCheckingSession] = useState(true)

  // Currently logged-in student
  const [currentStudent, setCurrentStudent] = useState(null)

  // Currently logged-in admin
  const [currentAdmin, setCurrentAdmin] = useState(null)


  // ==========================================
  // RESTORE STUDENT SESSION AFTER REFRESH
  // ==========================================

  useEffect(() => {

    async function restoreStudentSession() {

      const token = localStorage.getItem('studentToken')

      if (!token) {
        setIsCheckingSession(false)
        return
      }

      try {

        const response = await fetch(STUDENT_PROFILE_API, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        })

        const data = await response.json()

        if (!response.ok || !data.success || !data.student) {

          if (
            response.status === 401 ||
            response.status === 403 ||
            response.status === 404
          ) {
            localStorage.removeItem('studentToken')
          }

          setCurrentStudent(null)
          setPage('home')
          return

        }

        setCurrentStudent(data.student)
        setPage('dashboard')

      } catch (error) {

        console.error('Session Restore Error:', error)

        // Keep the token if the server is temporarily unavailable.
        setCurrentStudent(null)
        setPage('home')

      } finally {

        setIsCheckingSession(false)

      }

    }

    restoreStudentSession()

  }, [])


  // ==========================================
  // STUDENT REGISTRATION
  // ==========================================

  function handleRegisterSuccess() {

    // Registration is already saved in MongoDB.
    // Navigate to the student login page.
    setPage('student')

  }


  // ==========================================
  // STUDENT LOGIN
  // ==========================================

  function handleStudentLogin(student) {

    setCurrentStudent(student)
    setPage('dashboard')

  }


  // ==========================================
  // UPDATE STUDENT PROFILE
  // ==========================================

  function handleUpdateStudent(updatedStudent) {

    setCurrentStudent(updatedStudent)

  }


  // ==========================================
  // STUDENT LOGOUT
  // ==========================================

  function handleStudentLogout() {

    setCurrentStudent(null)

    localStorage.removeItem('studentToken')

    setPage('home')

  }


  // ==========================================
  // ADMIN LOGIN
  // ==========================================

  function handleAdminLogin(admin) {

    setCurrentAdmin(admin)
    setPage('adminDashboard')

  }


  // ==========================================
  // ADMIN LOGOUT
  // ==========================================

  function handleAdminLogout() {

    setCurrentAdmin(null)

    localStorage.removeItem('adminToken')
    localStorage.removeItem('admin')

    setPage('home')

  }


  // ==========================================
  // WAIT WHILE RESTORING SESSION
  // ==========================================

  if (isCheckingSession) {

    return (
      <div className="container">
        <p>Checking your session...</p>
      </div>
    )

  }


  // ==========================================
  // MAIN APPLICATION
  // ==========================================

  return (

    <div className="container">

      {/* Homepage */}
      {page === 'home' && (
        <>
          <h1>Student Placement Management System</h1>

          <p>
            Welcome to our College Placement Portal
          </p>

          <button onClick={() => setPage('student')}>
            Student Login
          </button>

          <button onClick={() => setPage('admin')}>
            Admin Login
          </button>
        </>
      )}


      {/* Student Login */}
      {page === 'student' && (
        <StudentLogin
          onRegister={() => setPage('register')}
          onLoginSuccess={handleStudentLogin}
        />
      )}


      {/* Admin Login */}
      {page === 'admin' && (
        <AdminLogin
          onLoginSuccess={handleAdminLogin}
        />
      )}


      {/* Student Registration */}
      {page === 'register' && (
        <StudentRegister
          onRegisterSuccess={handleRegisterSuccess}
        />
      )}


      {/* Student Dashboard */}
      {page === 'dashboard' && currentStudent && (
        <>
          <StudentDashboard
            student={currentStudent}
            onUpdateStudent={handleUpdateStudent}
          />

          <button onClick={handleStudentLogout}>
            Logout
          </button>
        </>
      )}


      {/* Admin Dashboard */}
      {page === 'adminDashboard' && currentAdmin && (
        <AdminDashboard
          onLogout={handleAdminLogout}
        />
      )}


      {/* Back to Home */}
      {page !== 'home' &&
        page !== 'dashboard' &&
        page !== 'adminDashboard' && (

          <button onClick={() => setPage('home')}>
            Back to Home
          </button>

        )}

    </div>

  )

}

export default App
