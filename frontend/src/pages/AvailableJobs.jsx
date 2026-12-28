
import { useState, useEffect, useCallback } from 'react'
import API_BASE_URL from '../config/api'

const JOBS_API = `${API_BASE_URL}/api/jobs`
const APPLICATIONS_API = `${API_BASE_URL}/api/applications`
const NOTIFICATIONS_API = `${API_BASE_URL}/api/notifications`

function AvailableJobs({ student }) {

  const [jobs, setJobs] = useState([])
  const [applications, setApplications] = useState([])

  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')

  const [loading, setLoading] = useState(false)
  const [fetchingJobs, setFetchingJobs] = useState(true)
  const [fetchingApplications, setFetchingApplications] = useState(true)

  // Display feedback messages
  function showMessage(text, type = 'success') {
    setMessage(text)
    setMessageType(type)
  }

  // Get student token
  function getToken() {
    return localStorage.getItem('studentToken')
  }

  // Fetch jobs directly from MongoDB
  const fetchJobs = useCallback(async () => {

    try {

      setFetchingJobs(true)

      const response = await fetch(JOBS_API)

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch jobs.')
      }

      const jobList = Array.isArray(data)
        ? data
        : data.jobs || data.data || []

      setJobs(jobList)

    } catch (error) {

      showMessage(error.message || 'Unable to load jobs.', 'error')

    } finally {

      setFetchingJobs(false)

    }

  }, [])

  // Fetch applications from MongoDB
  const fetchApplications = useCallback(async () => {

    const token = getToken()

    if (!token) {
      showMessage('Please log in again.', 'error')
      setFetchingApplications(false)
      return
    }

    try {

      setFetchingApplications(true)

      const response = await fetch(
        `${APPLICATIONS_API}/my-applications`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch applications.')
      }

      setApplications(data.applications || [])

    } catch (error) {

      showMessage(error.message || 'Unable to fetch applications.', 'error')

    } finally {

      setFetchingApplications(false)

    }

  }, [])

  // Load jobs and applications when component opens
  useEffect(() => {

    fetchJobs()
    fetchApplications()

  }, [fetchJobs, fetchApplications])

  // Check student eligibility
  function isEligible(job) {

    const studentCGPA = Number(student?.cgpa)

    const studentBranch = String(student?.branch || '')
      .trim()
      .toUpperCase()

    const eligibleBranches = Array.isArray(job.branches)
      ? job.branches.map(branch =>
          String(branch).trim().toUpperCase()
        )
      : []

    const minimumCGPA = Number(job.minCGPA)

    return (
      Number.isFinite(studentCGPA) &&
      Number.isFinite(minimumCGPA) &&
      studentCGPA >= minimumCGPA &&
      eligibleBranches.includes(studentBranch)
    )

  }

  // Apply for a job using MongoDB API
  async function applyJob(job) {

    setMessage('')

    if (!student?.email) {
      showMessage(
        'Student information is unavailable. Please log in again.',
        'error'
      )
      return
    }

    const token = getToken()

    if (!token) {
      showMessage(
        'Authentication expired. Please log in again.',
        'error'
      )
      return
    }

    if (!job?._id) {
      showMessage('Invalid job information.', 'error')
      return
    }

    const alreadyApplied = applications.some(
      application =>
        String(application.jobId) === String(job._id)
    )

    if (alreadyApplied) {
      showMessage('You have already applied for this job.', 'error')
      return
    }

    if (!isEligible(job)) {
      showMessage('Sorry! You are not eligible for this job.', 'error')
      return
    }

    setLoading(true)

    try {

      // Submit application to MongoDB
      const response = await fetch(
        `${APPLICATIONS_API}/apply`,
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },

          body: JSON.stringify({
            jobId: job._id,
            company: job.company,
            role: job.role
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Application submission failed.'
        )
      }

      // Update application list
      setApplications(previous => [
        {
          ...data.application,
          _id: data.application.id || data.application._id
        },
        ...previous
      ])

      // Create notification in MongoDB
      try {

        const notificationResponse = await fetch(
          NOTIFICATIONS_API,
          {
            method: 'POST',

            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },

            body: JSON.stringify({
              title: 'Job Application Submitted',
              message: `Your application for ${job.role} at ${job.company} has been submitted successfully.`,
              type: 'success'
            })
          }
        )

        const notificationData = await notificationResponse.json()

        if (!notificationResponse.ok) {
          throw new Error(
            notificationData.message || 'Notification creation failed.'
          )
        }

        showMessage(
          `Successfully applied to ${job.company}! Notification created.`
        )

      } catch (notificationError) {

        console.error('Notification Error:', notificationError)

        showMessage(
          `Successfully applied to ${job.company}, but notification could not be created.`,
          'error'
        )

      }

    } catch (error) {

      showMessage(error.message, 'error')

    } finally {

      setLoading(false)

    }

  }

  return (
    <div className="jobs-page">

      <h1>Available Jobs</h1>

      <p>Explore placement opportunities from top companies.</p>

      <div className="job-student-info">

        <h3>Welcome, {student?.name}</h3>

        <p>Branch: {student?.branch}</p>

        <p>CGPA: {student?.cgpa}</p>

      </div>

      {message && (
        <p
          className={`job-message ${messageType}`}
          role="status"
        >
          {message}
        </p>
      )}

      <h2>Total Available Jobs: {jobs.length}</h2>

      <div className="jobs-container">

        {fetchingJobs ? (

          <p>Loading available jobs...</p>

        ) : jobs.length === 0 ? (

          <p>No jobs available currently.</p>

        ) : (

          jobs.map(job => {

            const eligible = isEligible(job)

            const applied = applications.some(
              application =>
                String(application.jobId) === String(job._id)
            )

            return (

              <div className="job-card" key={job._id}>

                <h2>{job.company}</h2>

                <h3>{job.role}</h3>

                <p>{job.description}</p>

                <div className="job-details">

                  <p>
                    <strong>Location:</strong> {job.location || 'Not specified'}
                  </p>

                  <p>
                    <strong>Salary:</strong> {job.salary || 'Not specified'}
                  </p>

                  <p>
                    <strong>Minimum CGPA:</strong> {job.minCGPA ?? 'Not specified'}
                  </p>

                  <p>
                    <strong>Eligible Branches:</strong>{' '}
                    {Array.isArray(job.branches)
                      ? job.branches.join(', ')
                      : 'Not specified'}
                  </p>

                  <p>
                    <strong>Required Skills:</strong>{' '}
                    {Array.isArray(job.skills)
                      ? job.skills.join(', ')
                      : 'Not specified'}
                  </p>

                </div>

                <p className={eligible ? 'eligible' : 'not-eligible'}>
                  {eligible ? 'Eligible to Apply' : 'Not Eligible'}
                </p>

                <button
                  onClick={() => applyJob(job)}
                  disabled={
                    !eligible ||
                    applied ||
                    loading ||
                    fetchingApplications
                  }
                >
                  {applied
                    ? 'Already Applied'
                    : loading
                      ? 'Applying...'
                      : fetchingApplications
                        ? 'Loading...'
                        : eligible
                          ? 'Apply Now'
                          : 'Not Eligible'}
                </button>

              </div>

            )

          })

        )}

      </div>

      <div className="applications-summary">

        <h2>My Applications</h2>

        <p>Total Applications: {applications.length}</p>

        {fetchingApplications ? (

          <p>Loading your applications...</p>

        ) : applications.length === 0 ? (

          <p>You have not applied for any jobs yet.</p>

        ) : (

          applications.map(application => (

            <div
              className="application-item"
              key={application._id || application.id}
            >

              <h3>{application.company}</h3>

              <p>{application.role}</p>

              <p>Status: {application.status}</p>

            </div>

          ))

        )}

      </div>

    </div>
  )
}

export default AvailableJobs
