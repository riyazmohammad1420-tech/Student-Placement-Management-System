
import { useState, useEffect } from 'react'
import API_BASE_URL from '../config/api'

const API_URL = `${API_BASE_URL}/api/applications`

function ManageApplications({ onBack }) {
  const [applications, setApplications] = useState([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)

  // Normalize application status
  function normalizeStatus(status) {
    return String(status || 'Applied').trim().toLowerCase()
  }

  // Fetch all applications from MongoDB
  async function loadApplications() {
    try {
      setLoading(true)
      setMessage('')

      const adminToken = localStorage.getItem('adminToken')

      if (!adminToken) {
        setMessage('Admin authentication required. Please log in again.')
        return
      }

      const response = await fetch(`${API_URL}/admin/all`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${adminToken}`
        }
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to fetch applications.')
      }

      setApplications(
        Array.isArray(data.applications) ? data.applications : []
      )
    } catch (error) {
      console.error('Fetch Applications Error:', error)
      setMessage(error.message || 'Unable to load applications.')
    } finally {
      setLoading(false)
    }
  }

  // Load applications when the page opens
  useEffect(() => {
    loadApplications()
  }, [])

  // Update application status through backend
  async function updateStatus(application, newStatus) {
    try {
      setMessage('')

      if (!application._id) {
        setMessage('Application ID is missing. Please refresh the page.')
        return
      }

      const currentStatus = normalizeStatus(application.status)

      if (currentStatus === normalizeStatus(newStatus)) {
        setMessage('Application already has this status.')
        return
      }

      const adminToken = localStorage.getItem('adminToken')

      if (!adminToken) {
        setMessage('Admin authentication required. Please log in again.')
        return
      }

      setUpdatingId(application._id)

      const response = await fetch(
        `${API_URL}/admin/${application._id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`
          },
          body: JSON.stringify({
            status: newStatus
          })
        }
      )

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to update application status.')
      }

      // Update the application in the UI
      if (data.application) {
        setApplications(previousApplications =>
          previousApplications.map(item =>
            item._id === application._id
              ? { ...item, ...data.application }
              : item
          )
        )
      } else {
        // Refresh from MongoDB if updated application was not returned
        await loadApplications()
      }

      setMessage(
        `${application.studentName || 'Student'}'s application status has been updated to ${newStatus}. ${
          data.notificationSent
            ? 'Student notification sent successfully.'
            : 'Please verify the student notification.'
        }`
      )
    } catch (error) {
      console.error('Update Application Status Error:', error)
      setMessage(error.message || 'Unable to update application status.')
    } finally {
      setUpdatingId(null)
    }
  }

  // Application statistics
  const totalApplications = applications.length

  const shortlisted = applications.filter(
    app => normalizeStatus(app.status) === 'shortlisted'
  ).length

  const rejected = applications.filter(
    app => normalizeStatus(app.status) === 'rejected'
  ).length

  const selected = applications.filter(
    app => normalizeStatus(app.status) === 'selected'
  ).length

  const pending = applications.filter(app => {
    const status = normalizeStatus(app.status)
    return status === 'applied' || status === 'pending'
  }).length

  return (
    <div className="manage-applications">

      <h1>Manage Applications</h1>

      <p>Review and manage student placement applications.</p>

      {/* Application Statistics */}
      <div className="application-stats">

        <div className="application-stat-card">
          <h3>Total Applications</h3>
          <h2>{totalApplications}</h2>
        </div>

        <div className="application-stat-card">
          <h3>Pending</h3>
          <h2>{pending}</h2>
        </div>

        <div className="application-stat-card">
          <h3>Shortlisted</h3>
          <h2>{shortlisted}</h2>
        </div>

        <div className="application-stat-card">
          <h3>Rejected</h3>
          <h2>{rejected}</h2>
        </div>

        <div className="application-stat-card">
          <h3>Selected</h3>
          <h2>{selected}</h2>
        </div>

      </div>

      {message && (
        <p
          className="application-admin-message"
          role="status"
        >
          {message}
        </p>
      )}

      {/* Applications List */}
      <h2>All Student Applications</h2>

      <div className="admin-applications-list">

        {loading ? (

          <p>Loading applications...</p>

        ) : applications.length === 0 ? (

          <p>No student applications received yet.</p>

        ) : (

          applications.map((application, index) => {

            const currentStatus = application.status || 'Applied'
            const normalizedStatus = normalizeStatus(currentStatus)
            const isUpdating = updatingId === application._id

            return (
              <div
                className="admin-application-card"
                key={application._id || index}
              >

                <h2>{application.company}</h2>

                <h3>{application.role}</h3>

                <hr />

                <h3>Student Details</h3>

                <p>
                  <strong>Name:</strong>{' '}
                  {application.studentName || 'Not provided'}
                </p>

                <p>
                  <strong>Email:</strong>{' '}
                  {application.studentEmail || 'Not provided'}
                </p>

                <p>
                  <strong>Roll Number:</strong>{' '}
                  {application.rollNumber || 'Not provided'}
                </p>

                <p>
                  <strong>Branch:</strong>{' '}
                  {application.branch || 'Not provided'}
                </p>

                <p>
                  <strong>CGPA:</strong>{' '}
                  {application.cgpa ?? 'Not provided'}
                </p>

                <p>
                  <strong>Application Status:</strong>{' '}
                  <span
                    className={`application-status ${normalizedStatus}`}
                  >
                    {currentStatus}
                  </span>
                </p>

                {/* Application Status Actions */}
                <div className="application-admin-actions">

                  <button
                    className="shortlist-button"
                    onClick={() =>
                      updateStatus(application, 'Shortlisted')
                    }
                    disabled={isUpdating || normalizedStatus === 'shortlisted'}
                  >
                    {isUpdating ? 'Updating...' : 'Shortlist'}
                  </button>

                  <button
                    className="reject-button"
                    onClick={() =>
                      updateStatus(application, 'Rejected')
                    }
                    disabled={isUpdating || normalizedStatus === 'rejected'}
                  >
                    Reject
                  </button>

                  <button
                    className="selected-button"
                    onClick={() =>
                      updateStatus(application, 'Selected')
                    }
                    disabled={isUpdating || normalizedStatus === 'selected'}
                  >
                    Select Student
                  </button>

                  <button
                    className="pending-button"
                    onClick={() =>
                      updateStatus(application, 'Applied')
                    }
                    disabled={isUpdating || normalizedStatus === 'applied'}
                  >
                    Reset Status
                  </button>

                </div>

              </div>
            )
          })

        )}

      </div>

      {/* Back Button */}
      <button
        type="button"
        className="back-button"
        onClick={onBack}
      >
        Back to Admin Dashboard
      </button>

    </div>
  )
}

export default ManageApplications
