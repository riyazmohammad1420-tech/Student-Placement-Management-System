
import { useState, useEffect, useMemo, useCallback } from 'react'
import API_BASE_URL from '../config/api'

function AdvancedAnalytics({ onBack }) {

  const STUDENTS_API = `${API_BASE_URL}/api/admin/students`
  const JOBS_API = `${API_BASE_URL}/api/jobs`
  const APPLICATIONS_API = `${API_BASE_URL}/api/applications/admin/all`

  const [students, setStudents] = useState([])
  const [jobs, setJobs] = useState([])
  const [applications, setApplications] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch all analytics data from MongoDB
  const fetchAnalyticsData = useCallback(async () => {

    try {

      setLoading(true)
      setError('')

      const token = localStorage.getItem('adminToken')

      if (!token) {
        throw new Error('Admin authentication required. Please login again.')
      }

      const headers = {
        Authorization: `Bearer ${token}`
      }

      const [
        studentsResponse,
        jobsResponse,
        applicationsResponse
      ] = await Promise.all([

        fetch(STUDENTS_API, { headers }),
        fetch(JOBS_API, { headers }),
        fetch(APPLICATIONS_API, { headers })

      ])

      const [
        studentsData,
        jobsData,
        applicationsData
      ] = await Promise.all([

        studentsResponse.json(),
        jobsResponse.json(),
        applicationsResponse.json()

      ])

      if (!studentsResponse.ok || !studentsData.success) {
        throw new Error(studentsData.message || 'Unable to fetch students.')
      }

      if (!jobsResponse.ok || !jobsData.success) {
        throw new Error(jobsData.message || 'Unable to fetch jobs.')
      }

      if (!applicationsResponse.ok || !applicationsData.success) {
        throw new Error(applicationsData.message || 'Unable to fetch applications.')
      }

      setStudents(studentsData.students || [])
      setJobs(jobsData.jobs || [])

      const formattedApplications = (
        applicationsData.applications || []
      ).map(application => ({

        ...application,

        status: String(application.status || 'Applied')
          .trim()
          .toLowerCase(),

        studentName: application.studentName || '',
        studentEmail: application.studentEmail || '',
        branch: application.branch || ''

      }))

      setApplications(formattedApplications)

    } catch (error) {

      console.error('Advanced Analytics Fetch Error:', error)
      setError(error.message || 'Unable to load analytics data.')

    } finally {

      setLoading(false)

    }

  }, [])

  // Load data when page opens and refresh when browser regains focus
  useEffect(() => {

    fetchAnalyticsData()

    function handleFocus() {
      fetchAnalyticsData()
    }

    window.addEventListener('focus', handleFocus)

    return () => {
      window.removeEventListener('focus', handleFocus)
    }

  }, [fetchAnalyticsData])

  // Main statistics
  const totalStudents = students.length
  const totalJobs = jobs.length
  const totalApplications = applications.length

  // Application status counts
  const getStatus = application =>
    String(application.status || 'applied').trim().toLowerCase()

  const countStatus = status =>
    applications.filter(
      app => getStatus(app) === status.toLowerCase()
    ).length

  const applied = countStatus('Applied')
  const shortlisted = countStatus('Shortlisted')
  const rejected = countStatus('Rejected')
  const selected = countStatus('Selected')

  // Count unique students with at least one selected application
  const selectedStudents = new Set(

    applications
      .filter(app => getStatus(app) === 'selected')
      .map(app => app.studentEmail?.toLowerCase())
      .filter(Boolean)

  ).size

  // Placement percentage
  const placementPercentage = totalStudents > 0
    ? ((selectedStudents / totalStudents) * 100).toFixed(1)
    : '0.0'

  // Application conversion rate
  const selectionRate = totalApplications > 0
    ? ((selected / totalApplications) * 100).toFixed(1)
    : '0.0'

  // Application status chart
  const statusData = [

    { label: 'Applied', value: applied, className: 'applied-bar' },
    { label: 'Shortlisted', value: shortlisted, className: 'shortlisted-bar' },
    { label: 'Rejected', value: rejected, className: 'rejected-bar' },
    { label: 'Selected', value: selected, className: 'selected-bar' }

  ]

  const maxStatus = Math.max(
    ...statusData.map(item => item.value),
    1
  )

  // Company-wise application statistics
  const companyNames = [

    ...new Set([

      ...jobs.map(job => job.company),
      ...applications.map(app => app.company)

    ].filter(Boolean))

  ]

  const companyData = companyNames.map(company => {

    const companyApplications = applications.filter(

      app =>
        String(app.company || '').toLowerCase() ===
        String(company).toLowerCase()

    )

    return {

      name: company,
      total: companyApplications.length,

      selected: companyApplications.filter(
        app => getStatus(app) === 'selected'
      ).length,

      shortlisted: companyApplications.filter(
        app => getStatus(app) === 'shortlisted'
      ).length

    }

  }).sort((a, b) => b.total - a.total)

  const maxCompany = Math.max(
    ...companyData.map(company => company.total),
    1
  )

  // Branch-wise student distribution
  const branchData = Object.values(

    students.reduce((result, student) => {

      const branch = student.branch?.trim() || 'Not Specified'
      const key = branch.toLowerCase()

      if (!result[key]) {

        result[key] = {
          name: branch,
          total: 0
        }

      }

      result[key].total++

      return result

    }, {})

  ).sort((a, b) => b.total - a.total)

  const maxBranch = Math.max(
    ...branchData.map(branch => branch.total),
    1
  )

  // Loading state
  if (loading) {

    return (

      <div className="dashboard advanced-analytics">

        <div className="analytics-header">
          <div>
            <h1>Advanced Analytics</h1>
            <p>Loading analytics data from MongoDB...</p>
          </div>
        </div>

      </div>

    )

  }

  // Error state
  if (error) {

    return (

      <div className="dashboard advanced-analytics">

        <div className="analytics-header">

          <div>
            <h1>Advanced Analytics</h1>
            <p>{error}</p>
          </div>

          <div className="analytics-header-actions">

            <button
              className="analytics-refresh-button"
              onClick={fetchAnalyticsData}
              disabled={loading}
            >
              Retry
            </button>

            <button
              className="analytics-back-button"
              onClick={onBack}
            >
              Back to Dashboard
            </button>

          </div>

        </div>

      </div>

    )

  }

  return (

    <div className="dashboard advanced-analytics">

      {/* Header */}
      <div className="analytics-header">

        <div>
          <h1>Advanced Analytics</h1>

          <p>
            Visual insights into student placements and recruitment performance.
          </p>
        </div>

        <div className="analytics-header-actions">

          <button
            className="analytics-refresh-button"
            onClick={fetchAnalyticsData}
            disabled={loading}
          >
            Refresh Data
          </button>

          <button
            className="analytics-back-button"
            onClick={onBack}
          >
            Back to Dashboard
          </button>

        </div>

      </div>

      {/* Key Performance Indicators */}
      <h2>Key Performance Indicators</h2>

      <div className="dashboard-cards">

        <div className="card analytics-card">
          <h3>Registered Students</h3>
          <h2>{totalStudents}</h2>
          <p>Total registered students</p>
        </div>

        <div className="card analytics-card">
          <h3>Available Jobs</h3>
          <h2>{totalJobs}</h2>
          <p>Placement opportunities</p>
        </div>

        <div className="card analytics-card">
          <h3>Total Applications</h3>
          <h2>{totalApplications}</h2>
          <p>Applications submitted</p>
        </div>

        <div className="card analytics-card">
          <h3>Selected Students</h3>
          <h2>{selectedStudents}</h2>
          <p>Students with a selection</p>
        </div>

        <div className="card analytics-card">
          <h3>Placement Percentage</h3>
          <h2>{placementPercentage}%</h2>
          <p>Selected students / registered students</p>
        </div>

        <div className="card analytics-card">
          <h3>Application Selection Rate</h3>
          <h2>{selectionRate}%</h2>
          <p>Selected applications / total applications</p>
        </div>

      </div>

      {/* Application Status Chart */}
      <div className="analytics-section">

        <h2>Application Status Analysis</h2>

        <p className="analytics-description">
          Distribution of applications according to their current status.
        </p>

        {totalApplications === 0 ? (

          <p>No application data available yet.</p>

        ) : (

          <div className="analytics-chart">

            {statusData.map(item => (

              <div
                className="analytics-bar-item"
                key={item.label}
              >

                <div className="analytics-bar-label">
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </div>

                <div className="analytics-bar-track">

                  <div
                    className={`analytics-bar ${item.className}`}
                    style={{
                      width: `${(item.value / maxStatus) * 100}%`
                    }}
                  />

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

      {/* Company-wise Analytics */}
      <div className="analytics-section">

        <h2>Company-wise Recruitment Analysis</h2>

        <p className="analytics-description">
          Compare the number of applications received by each company.
        </p>

        {companyData.length === 0 ? (

          <p>No company data available.</p>

        ) : (

          <div className="analytics-chart">

            {companyData.map(company => (

              <div
                className="analytics-bar-item"
                key={company.name}
              >

                <div className="analytics-bar-label">

                  <span>{company.name}</span>

                  <strong>
                    {company.total} applications |{' '}
                    {company.selected} selected
                  </strong>

                </div>

                <div className="analytics-bar-track">

                  <div
                    className="analytics-bar company-bar"
                    style={{
                      width: `${(company.total / maxCompany) * 100}%`
                    }}
                  />

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

      {/* Branch-wise Analytics */}
      <div className="analytics-section">

        <h2>Branch-wise Student Distribution</h2>

        <p className="analytics-description">
          Number of registered students from each academic branch.
        </p>

        {branchData.length === 0 ? (

          <p>No registered student data available.</p>

        ) : (

          <div className="analytics-chart">

            {branchData.map(branch => (

              <div
                className="analytics-bar-item"
                key={branch.name}
              >

                <div className="analytics-bar-label">
                  <span>{branch.name}</span>
                  <strong>{branch.total} students</strong>
                </div>

                <div className="analytics-bar-track">

                  <div
                    className="analytics-bar branch-bar"
                    style={{
                      width: `${(branch.total / maxBranch) * 100}%`
                    }}
                  />

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

      {/* Placement Insights */}
      <div className="analytics-section">

        <h2>Placement Insights</h2>

        <div className="analytics-insights">

          <div className="insight-item">
            <h3>{shortlisted}</h3>
            <p>Applications shortlisted</p>
          </div>

          <div className="insight-item">
            <h3>{rejected}</h3>
            <p>Applications rejected</p>
          </div>

          <div className="insight-item">
            <h3>{selected}</h3>
            <p>Selected applications</p>
          </div>

          <div className="insight-item">
            <h3>{applied}</h3>
            <p>Applications still marked Applied</p>
          </div>

        </div>

      </div>

    </div>

  )
}

export default AdvancedAnalytics
