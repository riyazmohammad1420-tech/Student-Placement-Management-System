
import { useEffect, useState } from 'react'
import API_BASE_URL from '../config/api'

function PlacementStatus({ student }) {

  const [applications, setApplications] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch applications from MongoDB
  useEffect(() => {

    let isActive = true

    async function fetchApplications() {

      const token = localStorage.getItem('studentToken')

      if (!token) {
        setError('Please log in again to view your placement status.')
        setLoading(false)
        return
      }

      try {

        setLoading(true)
        setError('')

        const response = await fetch(
          `${API_BASE_URL}/api/applications/my-applications`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(
            data.message || 'Unable to fetch placement status.'
          )
        }

        if (isActive) {
          setApplications(data.applications || [])
        }

      } catch (error) {

        if (isActive) {
          setError(error.message)
        }

      } finally {

        if (isActive) {
          setLoading(false)
        }

      }
    }

    fetchApplications()

    return () => {
      isActive = false
    }

  }, [student?.email])

  const total = applications.length

  // Count applications by status
  const countStatus = (status) =>
    applications.filter(app =>
      String(app.status || 'Applied').trim().toLowerCase() ===
      status.toLowerCase()
    ).length

  // Get status safely
  const getStatus = (application) => {
    return String(application.status || 'Applied').trim()
  }

  // Convert status into a CSS class
  const getStatusClass = (status) =>
    `status-${status.toLowerCase().replace(/\s+/g, '-')}`

  return (
    <div className="dashboard">

      <h1>My Placement Status</h1>

      <p>Track your placement application progress.</p>

      {/* Student Information */}
      <div className="job-student-info">

        <h3>Welcome, {student?.name}</h3>

        <p>Roll Number: {student?.rollNumber}</p>

        <p>Branch: {student?.branch}</p>

        <p>CGPA: {student?.cgpa}</p>

      </div>

      {/* Loading */}
      {loading && (
        <p>Loading your placement status...</p>
      )}

      {/* Error */}
      {!loading && error && (
        <p className="job-message error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && (
        <>

          {/* Application Statistics */}
          <div className="dashboard-cards">

            <div className="card">
              <h3>Total Applications</h3>
              <h2>{total}</h2>
            </div>

            <div className="card">
              <h3>Applied</h3>
              <h2>{countStatus('Applied')}</h2>
            </div>

            <div className="card">
              <h3>Shortlisted</h3>
              <h2>{countStatus('Shortlisted')}</h2>
            </div>

            <div className="card">
              <h3>Rejected</h3>
              <h2>{countStatus('Rejected')}</h2>
            </div>

            <div className="card">
              <h3>Selected</h3>
              <h2>{countStatus('Selected')}</h2>
            </div>

          </div>

          {/* Company-wise Application Status */}
          <div className="applications-summary">

            <h2>Company-wise Placement Status</h2>

            {applications.length === 0 ? (

              <p>You have not applied for any jobs yet.</p>

            ) : (

              applications.map((application, index) => {

                const status = getStatus(application)

                return (

                  <div
                    className="application-item"
                    key={application.id || `${application.jobId}-${index}`}
                  >

                    <h3>{application.company}</h3>

                    <p>{application.role}</p>

                    <p>
                      <strong>Application Status:</strong>
                      {' '}

                      <span className={getStatusClass(status)}>
                        {status}
                      </span>

                    </p>

                  </div>

                )
              })

            )}

          </div>

        </>
      )}

    </div>
  )
}

export default PlacementStatus
