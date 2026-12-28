
import { useState, useEffect } from 'react'
import API_BASE_URL from '../config/api'

function MyApplications({ student }) {

  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  async function fetchApplications() {

    const token = localStorage.getItem('studentToken')

    if (!token) {
      setMessage('Please log in again.')
      setLoading(false)
      return
    }

    try {

      setLoading(true)
      setMessage('')

      const response = await fetch(
        `${API_BASE_URL}/api/applications/my-applications`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to fetch applications.'
        )
      }

      setApplications(data.applications || [])

    } catch (error) {

      setMessage(error.message)

    } finally {

      setLoading(false)

    }
  }

  useEffect(() => {
    fetchApplications()
  }, [student?.email])

  function getStatusClass(status) {
    return status
      ?.toLowerCase()
      .replace(/\s+/g, '-')
  }

  return (
    <div className="my-applications-page">

      <h1>My Applications</h1>

      <p>Welcome, {student?.name}!</p>

      <div className="application-summary">
        <h2>Application Summary</h2>
        <p>Total Applications: {applications.length}</p>
      </div>

      {loading ? (

        <p>Loading your applications...</p>

      ) : message ? (

        <p className="form-message error" role="alert">
          {message}
        </p>

      ) : applications.length === 0 ? (

        <div className="no-applications">
          <h3>No Applications Yet</h3>
          <p>
            You have not applied for any jobs yet.
            Explore Available Jobs to get started!
          </p>
        </div>

      ) : (

        <div className="applications-container">

          {applications.map(application => (

            <div
              className="application-card"
              key={application.id || application._id}
            >

              <h2>{application.company}</h2>

              <p>
                <strong>Role:</strong> {application.role}
              </p>

              <p>
                <strong>Application Date:</strong>{' '}
                {application.appliedAt
                  ? new Date(application.appliedAt).toLocaleDateString()
                  : 'Not available'}
              </p>

              <p>
                <strong>Status:</strong>{' '}
                <span
                  className={`application-status ${getStatusClass(application.status)}`}
                >
                  {application.status}
                </span>
              </p>

            </div>

          ))}

        </div>

      )}

    </div>
  )
}

export default MyApplications
