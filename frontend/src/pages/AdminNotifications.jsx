
import { useEffect, useState } from 'react'
import API_BASE_URL from '../config/api'

function AdminNotifications({ onBack }) {

  const API_URL = `${API_BASE_URL}/api/notifications`
  const STUDENTS_API = `${API_BASE_URL}/api/admin/students`

  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [recipient, setRecipient] = useState('all')

  const [feedback, setFeedback] = useState('')
  const [feedbackType, setFeedbackType] = useState('success')

  const [students, setStudents] = useState([])
  const [sentAnnouncements, setSentAnnouncements] = useState([])

  const [loading, setLoading] = useState(true)
  const [studentsLoading, setStudentsLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  // Get admin token
  function getAdminToken() {
    return localStorage.getItem('adminToken')
  }

  // Show feedback
  function showFeedback(text, type = 'success') {
    setFeedback(text)
    setFeedbackType(type)
  }

  // Fetch registered students directly from MongoDB
  async function fetchStudents() {

    try {

      const token = getAdminToken()

      if (!token) {
        throw new Error('Admin authentication required. Please login again.')
      }

      const response = await fetch(STUDENTS_API, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to fetch students.')
      }

      setStudents(data.students || [])

    } catch (error) {

      console.error('Student Fetch Error:', error)

      showFeedback(
        error.message || 'Unable to load registered students.',
        'error'
      )

    } finally {

      setStudentsLoading(false)

    }

  }

  // Fetch announcement history from MongoDB
  async function fetchAnnouncements() {

    try {

      const token = getAdminToken()

      if (!token) {
        throw new Error('Admin authentication required. Please login again.')
      }

      const response = await fetch(`${API_URL}/admin/all`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch announcements.')
      }

      setSentAnnouncements(data.announcements || [])

    } catch (error) {

      console.error('Announcement Fetch Error:', error)

      showFeedback(
        error.message || 'Unable to load announcement history.',
        'error'
      )

    } finally {

      setLoading(false)

    }

  }

  // Load students and announcements when component opens
  useEffect(() => {

    fetchStudents()
    fetchAnnouncements()

  }, [])

  // Send announcement
  async function handleSendAnnouncement(e) {

    e.preventDefault()

    const cleanTitle = title.trim()
    const cleanMessage = message.trim()

    if (!cleanTitle || !cleanMessage) {

      showFeedback(
        'Please enter both title and message.',
        'error'
      )

      return

    }

    if (recipient !== 'all' && !students.some(
      student =>
        student.email?.toLowerCase() === recipient.toLowerCase()
    )) {

      showFeedback('Selected student was not found.', 'error')
      return

    }

    try {

      setSending(true)

      const token = getAdminToken()

      if (!token) {
        throw new Error('Admin authentication required. Please login again.')
      }

      const response = await fetch(`${API_URL}/admin/send`, {

        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },

        body: JSON.stringify({
          title: cleanTitle,
          message: cleanMessage,
          recipient
        })

      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to send announcement.')
      }

      // Clear form
      setTitle('')
      setMessage('')
      setRecipient('all')

      // Refresh announcement history
      await fetchAnnouncements()

      showFeedback(
        `Announcement sent successfully to ${data.recipientCount} student(s)!`
      )

    } catch (error) {

      console.error('Announcement Sending Error:', error)

      showFeedback(
        error.message || 'Unable to send announcement. Please try again.',
        'error'
      )

    } finally {

      setSending(false)

    }

  }

  // Delete announcement from MongoDB
  async function deleteAnnouncement(id) {

    const confirmDelete = window.confirm(
      'Delete this announcement from Admin history? This will also delete its associated student notifications.'
    )

    if (!confirmDelete) return

    try {

      setDeletingId(id)

      const token = getAdminToken()

      if (!token) {
        throw new Error('Admin authentication required. Please login again.')
      }

      const response = await fetch(`${API_URL}/admin/${id}`, {

        method: 'DELETE',

        headers: {
          Authorization: `Bearer ${token}`
        }

      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete announcement.')
      }

      setSentAnnouncements(previous =>
        previous.filter(announcement => announcement._id !== id)
      )

      showFeedback('Announcement deleted successfully.')

    } catch (error) {

      console.error('Announcement Deletion Error:', error)

      showFeedback(
        error.message || 'Unable to delete announcement.',
        'error'
      )

    } finally {

      setDeletingId(null)

    }

  }

  return (

    <div className="admin-notifications-page">

      <h1>Admin Notification Management</h1>

      <p>
        Send placement announcements and updates to students.
      </p>

      {/* Announcement Form */}

      <div className="announcement-form">

        <h2>Create Announcement</h2>

        <form onSubmit={handleSendAnnouncement}>

          <label htmlFor="notification-title">
            Notification Title
          </label>

          <input
            id="notification-title"
            type="text"
            placeholder="Enter notification title"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
          />

          <label htmlFor="notification-message">
            Notification Message
          </label>

          <textarea
            id="notification-message"
            placeholder="Write your announcement here..."
            value={message}
            onChange={e => setMessage(e.target.value)}
            rows="5"
            required
          />

          <label htmlFor="notification-recipient">
            Send To
          </label>

          <select
            id="notification-recipient"
            value={recipient}
            onChange={e => setRecipient(e.target.value)}
            disabled={studentsLoading || sending}
          >

            <option value="all">
              All Students
            </option>

            {students.map((student, index) => (

              <option
                key={student._id || student.email || index}
                value={student.email}
              >
                {student.name} ({student.email})
              </option>

            ))}

          </select>

          {studentsLoading && (
            <p>Loading registered students...</p>
          )}

          <button
            type="submit"
            disabled={sending || studentsLoading}
          >
            {sending ? 'Sending...' : 'Send Announcement'}
          </button>

        </form>

        {feedback && (

          <p
            className={`announcement-feedback ${feedbackType}`}
            role="status"
          >
            {feedback}
          </p>

        )}

      </div>

      {/* Announcement History */}

      <div className="announcement-history">

        <h2>Sent Announcements</h2>

        <p>
          Total Announcements: {sentAnnouncements.length}
        </p>

        {loading ? (

          <div className="no-announcements">
            <p>Loading announcements...</p>
          </div>

        ) : sentAnnouncements.length === 0 ? (

          <div className="no-announcements">

            <h3>No Announcements Yet</h3>

            <p>
              Announcements you send will appear here.
            </p>

          </div>

        ) : (

          sentAnnouncements.map(announcement => (

            <div
              className="announcement-card"
              key={announcement._id}
            >

              <h3>{announcement.title}</h3>

              <p>{announcement.message}</p>

              <p>
                <strong>Recipient:</strong>{' '}
                {announcement.recipient}
              </p>

              <p>
                <strong>Students Reached:</strong>{' '}
                {announcement.recipientCount}
              </p>

              <small>
                {new Date(announcement.date).toLocaleString()}
              </small>

              <div>

                <button
                  className="announcement-delete"
                  onClick={() =>
                    deleteAnnouncement(announcement._id)
                  }
                  disabled={deletingId === announcement._id}
                >
                  {deletingId === announcement._id
                    ? 'Deleting...'
                    : 'Delete from History'}
                </button>

              </div>

            </div>

          ))

        )}

      </div>

      {/* Back Button */}

      <button
        className="admin-notification-back"
        onClick={onBack}
      >
        Back to Admin Dashboard
      </button>

    </div>

  )

}

export default AdminNotifications
