
import { useState, useEffect } from 'react'

import API_BASE_URL from '../config/api'

import AvailableJobs from './AvailableJobs'
import PlacementStatus from './PlacementStatus'
import ResumeManagement from './ResumeManagement'
import StudentNotifications from './StudentNotifications'
import MyApplications from './MyApplications'

function StudentDashboard({ student, onUpdateStudent }) {

  const [currentView, setCurrentView] = useState('dashboard')
  const [isEditing, setIsEditing] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')
  const [loading, setLoading] = useState(false)

  const [formData, setFormData] = useState({
    name: student?.name || '',
    branch: student?.branch || '',
    cgpa: student?.cgpa || ''
  })

  useEffect(() => {
    setFormData({
      name: student?.name || '',
      branch: student?.branch || '',
      cgpa: student?.cgpa || ''
    })
  }, [student])

  function handleChange(e) {
    const { name, value } = e.target

    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  function showMessage(text, type = 'success') {
    setMessage(text)
    setMessageType(type)
  }

  // Update Profile using MongoDB
  async function handleProfileUpdate(e) {

    e.preventDefault()

    if (loading) return

    setMessage('')

    const name = formData.name.trim()
    const branch = formData.branch.trim().toUpperCase()
    const cgpa = Number(formData.cgpa)

    if (!name || !branch || formData.cgpa === '') {
      showMessage('Please fill all required fields.', 'error')
      return
    }

    if (!Number.isFinite(cgpa) || cgpa < 0 || cgpa > 10) {
      showMessage('CGPA must be between 0 and 10.', 'error')
      return
    }

    try {

      setLoading(true)

      const token = localStorage.getItem('studentToken')

      if (!token) {
        showMessage(
          'Please log in again. Authentication token missing.',
          'error'
        )
        return
      }

      const response = await fetch(
        `${API_BASE_URL}/api/students/profile`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            name,
            branch,
            cgpa
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        showMessage(
          data.message || 'Profile update failed.',
          'error'
        )
        return
      }

      onUpdateStudent(data.student)

      setIsEditing(false)

      showMessage('Profile updated successfully!')

    } catch (error) {

      console.error('Profile Update Error:', error)

      showMessage(
        'Unable to connect to the server.',
        'error'
      )

    } finally {
      setLoading(false)
    }
  }

  function handleCancelEdit() {

    setIsEditing(false)
    setMessage('')

    setFormData({
      name: student?.name || '',
      branch: student?.branch || '',
      cgpa: student?.cgpa || ''
    })
  }

  // Profile Page
  if (currentView === 'profile') {

    return (
      <div className="dashboard">

        <h1>My Profile</h1>

        {message && (
          <p className={`form-message ${messageType}`} role="status">
            {message}
          </p>
        )}

        {!isEditing ? (

          <div className="profile-details">

            <h2>Student Information</h2>

            <p><strong>Full Name:</strong> {student?.name}</p>
            <p><strong>Email:</strong> {student?.email}</p>
            <p><strong>Roll Number:</strong> {student?.rollNumber}</p>
            <p><strong>Branch:</strong> {student?.branch}</p>
            <p><strong>CGPA:</strong> {student?.cgpa}</p>

            <button onClick={() => {
              setMessage('')
              setIsEditing(true)
            }}>
              Edit Profile
            </button>

          </div>

        ) : (

          <div className="profile-details">

            <h2>Edit Profile</h2>

            <form onSubmit={handleProfileUpdate}>

              <label htmlFor="profile-name">Full Name</label>
              <input
                id="profile-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                maxLength="100"
              />

              <label htmlFor="profile-branch">Branch</label>
              <input
                id="profile-branch"
                type="text"
                name="branch"
                value={formData.branch}
                onChange={handleChange}
                required
              />

              <label htmlFor="profile-cgpa">CGPA</label>
              <input
                id="profile-cgpa"
                type="number"
                name="cgpa"
                value={formData.cgpa}
                onChange={handleChange}
                min="0"
                max="10"
                step="0.01"
                required
              />

              <label htmlFor="profile-email">Email</label>
              <input
                id="profile-email"
                type="email"
                value={student?.email || ''}
                disabled
              />

              <label htmlFor="profile-roll">Roll Number</label>
              <input
                id="profile-roll"
                type="text"
                value={student?.rollNumber || ''}
                disabled
              />

              <button type="submit" disabled={loading}>
                {loading ? 'Saving...' : 'Save Changes'}
              </button>

              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={loading}
              >
                Cancel
              </button>

            </form>

          </div>

        )}

        <button onClick={() => {
          setCurrentView('dashboard')
          setMessage('')
          setIsEditing(false)
        }}>
          Back to Dashboard
        </button>

      </div>
    )
  }

  // Available Jobs
  if (currentView === 'jobs') {
    return (
      <div>
        <AvailableJobs student={student} />

        <button onClick={() => setCurrentView('dashboard')}>
          Back to Dashboard
        </button>
      </div>
    )
  }

  // My Applications
  if (currentView === 'applications') {
    return (
      <div>
        <MyApplications student={student} />

        <button onClick={() => setCurrentView('dashboard')}>
          Back to Dashboard
        </button>
      </div>
    )
  }

  // Placement Status
  if (currentView === 'status') {
    return (
      <div>
        <PlacementStatus student={student} />

        <button onClick={() => setCurrentView('dashboard')}>
          Back to Dashboard
        </button>
      </div>
    )
  }

  // Resume Management
  if (currentView === 'resume') {
    return (
      <div>
        <ResumeManagement student={student} />

        <button onClick={() => setCurrentView('dashboard')}>
          Back to Dashboard
        </button>
      </div>
    )
  }

  // Student Notifications
  if (currentView === 'notifications') {
    return (
      <div>
        <StudentNotifications student={student} />

        <button onClick={() => setCurrentView('dashboard')}>
          Back to Dashboard
        </button>
      </div>
    )
  }

  // Main Dashboard
  return (
    <div className="dashboard">

      <h1>Student Dashboard</h1>

      <p>Welcome, {student?.name}!</p>

      <div className="dashboard-cards">

        <div className="card">
          <h3>My Profile</h3>
          <p>View and update your academic details.</p>
          <button onClick={() => setCurrentView('profile')}>
            View Profile
          </button>
        </div>

        <div className="card">
          <h3>Available Jobs</h3>
          <p>Explore placement opportunities.</p>
          <button onClick={() => setCurrentView('jobs')}>
            View Jobs
          </button>
        </div>

        <div className="card">
          <h3>My Applications</h3>
          <p>Track your job applications.</p>
          <button onClick={() => setCurrentView('applications')}>
            View Applications
          </button>
        </div>

        <div className="card">
          <h3>Placement Status</h3>
          <p>Check your placement progress.</p>
          <button onClick={() => setCurrentView('status')}>
            View Status
          </button>
        </div>

        <div className="card">
          <h3>Resume Management</h3>
          <p>Upload, preview and download your resume.</p>
          <button onClick={() => setCurrentView('resume')}>
            Manage Resume
          </button>
        </div>

        <div className="card">
          <h3>My Notifications</h3>
          <p>View placement updates and important announcements.</p>
          <button onClick={() => setCurrentView('notifications')}>
            View Notifications
          </button>
        </div>

      </div>

    </div>
  )
}

export default StudentDashboard
