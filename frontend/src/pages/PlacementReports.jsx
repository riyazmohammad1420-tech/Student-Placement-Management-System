
import { useState, useEffect, useMemo, useCallback } from 'react'
import API_BASE_URL from '../config/api'

function PlacementReports({ students = [], onBack }) {

    const APPLICATIONS_API = `${API_BASE_URL}/api/applications/admin/all`
    const STUDENTS_API = `${API_BASE_URL}/api/admin/students`

    const [applications, setApplications] = useState([])
    const [totalStudents, setTotalStudents] = useState(0)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // Fetch report data from MongoDB
    const fetchReportData = useCallback(async () => {

        try {

            setError('')

            const token = localStorage.getItem('adminToken')

            if (!token) {
                throw new Error('Admin authentication required. Please login again.')
            }

            const headers = {
                Authorization: `Bearer ${token}`
            }

            // Fetch applications and registered students together
            const [applicationsResponse, studentsResponse] = await Promise.all([

                fetch(APPLICATIONS_API, {
                    method: 'GET',
                    headers
                }),

                fetch(STUDENTS_API, {
                    method: 'GET',
                    headers
                })

            ])

            const applicationsData = await applicationsResponse.json()
            const studentsData = await studentsResponse.json()

            if (!applicationsResponse.ok || !applicationsData.success) {
                throw new Error(
                    applicationsData.message || 'Unable to fetch applications.'
                )
            }

            if (!studentsResponse.ok || !studentsData.success) {
                throw new Error(
                    studentsData.message || 'Unable to fetch students.'
                )
            }

            // Store MongoDB application records
            const formattedApplications = applicationsData.applications.map(app => ({

                ...app,

                status: String(app.status || 'Applied')
                    .trim()
                    .toLowerCase(),

                studentName: app.studentName || '',
                studentEmail: app.studentEmail || '',
                rollNumber: app.rollNumber || '',
                branch: app.branch || '',
                cgpa: app.cgpa ?? ''

            }))

            setApplications(formattedApplications)
            setTotalStudents(studentsData.count ?? studentsData.students.length)

        } catch (error) {

            console.error('Reports Fetch Error:', error)

            setError(
                error.message || 'Unable to load placement reports.'
            )

        } finally {

            setLoading(false)

        }

    }, [])

    // Initial loading
    useEffect(() => {

        fetchReportData()

    }, [fetchReportData])

    // Refresh when admin returns to the page
    useEffect(() => {

        function handleFocus() {
            fetchReportData()
        }

        window.addEventListener('focus', handleFocus)

        return () => {
            window.removeEventListener('focus', handleFocus)
        }

    }, [fetchReportData])

    // Normalize status
    function getStatus(application) {
        return String(application.status || 'applied')
            .trim()
            .toLowerCase()
    }

    // Overall statistics
    const totalApplications = applications.length

    const countStatus = status =>
        applications.filter(
            app => getStatus(app) === status.toLowerCase()
        ).length

    const applied = countStatus('Applied')
    const underReview = countStatus('Under Review')
    const shortlisted = countStatus('Shortlisted')
    const rejected = countStatus('Rejected')
    const selected = countStatus('Selected')

    // Unique selected students
    const selectedStudents = new Set(

        applications
            .filter(app => getStatus(app) === 'selected')
            .map(app => app.studentEmail.toLowerCase())
            .filter(Boolean)

    ).size

    // Placement percentage
    const placementPercentage = totalStudents > 0
        ? ((selectedStudents / totalStudents) * 100).toFixed(1)
        : '0.0'

    // Application selection rate
    const selectionRate = totalApplications > 0
        ? ((selected / totalApplications) * 100).toFixed(1)
        : '0.0'

    // Company-wise statistics
    const companyReports = useMemo(() => {

        const reports = applications.reduce((result, app) => {

            const company = app.company || 'Unknown Company'

            if (!result[company]) {

                result[company] = {
                    company,
                    total: 0,
                    applied: 0,
                    underReview: 0,
                    shortlisted: 0,
                    rejected: 0,
                    selected: 0
                }

            }

            result[company].total++

            const status = getStatus(app)

            if (status === 'applied') {
                result[company].applied++
            }

            if (status === 'under review') {
                result[company].underReview++
            }

            if (status === 'shortlisted') {
                result[company].shortlisted++
            }

            if (status === 'rejected') {
                result[company].rejected++
            }

            if (status === 'selected') {
                result[company].selected++
            }

            return result

        }, {})

        return Object.values(reports)
            .sort((a, b) => b.total - a.total)

    }, [applications])

    // CSV-safe values
    function escapeCSV(value) {

        let text = String(value ?? '')

        // Prevent spreadsheet formula injection
        if (/^[\s]*[=+\-@]/.test(text)) {
            text = `'${text}`
        }

        return `"${text.replace(/"/g, '""')}"`

    }

    // Download report as CSV
    function downloadCSV() {

        const headers = [
            'Student Name',
            'Roll Number',
            'Email',
            'Branch',
            'CGPA',
            'Company',
            'Job Role',
            'Application Status'
        ]

        const rows = applications.map(app => [

            app.studentName,
            app.rollNumber,
            app.studentEmail,
            app.branch,
            app.cgpa,
            app.company,
            app.role,
            app.status

        ])

        const csvContent = [
            headers.map(escapeCSV).join(','),
            ...rows.map(row => row.map(escapeCSV).join(','))
        ].join('\n')

        const blob = new Blob(
            ['\uFEFF', csvContent],
            { type: 'text/csv;charset=utf-8;' }
        )

        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')

        link.href = url
        link.download = 'Student_Placement_Report.csv'

        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)

        URL.revokeObjectURL(url)

    }

    return (

        <div className="dashboard placement-reports">

            {/* Header */}
            <div className="reports-header">

                <div>
                    <h1>Student Placement Reports</h1>

                    <p>
                        Analyze student applications and placement performance.
                    </p>
                </div>

                <div className="reports-actions">

                    <button
                        onClick={fetchReportData}
                        disabled={loading}
                    >
                        {loading ? 'Refreshing...' : 'Refresh Data'}
                    </button>

                    <button
                        onClick={downloadCSV}
                        disabled={loading || applications.length === 0}
                    >
                        Download CSV Report
                    </button>

                    <button onClick={onBack}>
                        Back to Dashboard
                    </button>

                </div>

            </div>

            {loading ? (

                <p>Loading placement reports...</p>

            ) : error ? (

                <div>
                    <p>{error}</p>

                    <button onClick={fetchReportData}>
                        Retry
                    </button>
                </div>

            ) : (

                <>

                    {/* Overall Statistics */}
                    <h2>Overall Placement Statistics</h2>

                    <div className="dashboard-cards">

                        <div className="card">
                            <h3>Registered Students</h3>
                            <h2>{totalStudents}</h2>
                        </div>

                        <div className="card">
                            <h3>Total Applications</h3>
                            <h2>{totalApplications}</h2>
                        </div>

                        <div className="card">
                            <h3>Shortlisted</h3>
                            <h2>{shortlisted}</h2>
                        </div>

                        <div className="card">
                            <h3>Selected Applications</h3>
                            <h2>{selected}</h2>
                        </div>

                        <div className="card">
                            <h3>Selected Students</h3>
                            <h2>{selectedStudents}</h2>
                        </div>

                        <div className="card">
                            <h3>Rejected</h3>
                            <h2>{rejected}</h2>
                        </div>

                        <div className="card">
                            <h3>Placement Percentage</h3>
                            <h2>{placementPercentage}%</h2>
                        </div>

                        <div className="card">
                            <h3>Application Selection Rate</h3>
                            <h2>{selectionRate}%</h2>
                        </div>

                    </div>

                    {/* Status Breakdown */}
                    <div className="applications-summary">

                        <h2>Application Status Breakdown</h2>

                        <div className="report-status-row">
                            <span>Applied</span>
                            <strong>{applied}</strong>
                        </div>

                        <div className="report-status-row">
                            <span>Under Review</span>
                            <strong>{underReview}</strong>
                        </div>

                        <div className="report-status-row">
                            <span>Shortlisted</span>
                            <strong>{shortlisted}</strong>
                        </div>

                        <div className="report-status-row">
                            <span>Rejected</span>
                            <strong>{rejected}</strong>
                        </div>

                        <div className="report-status-row">
                            <span>Selected</span>
                            <strong>{selected}</strong>
                        </div>

                    </div>

                    {/* Company-wise Reports */}
                    <div className="applications-summary">

                        <h2>Company-wise Placement Statistics</h2>

                        {companyReports.length === 0 ? (

                            <p>No application data is available yet.</p>

                        ) : (

                            <div className="report-table-wrapper">

                                <table className="report-table">

                                    <thead>
                                        <tr>
                                            <th>Company</th>
                                            <th>Applications</th>
                                            <th>Applied</th>
                                            <th>Under Review</th>
                                            <th>Shortlisted</th>
                                            <th>Rejected</th>
                                            <th>Selected</th>
                                        </tr>
                                    </thead>

                                    <tbody>

                                        {companyReports.map(report => (

                                            <tr key={report.company}>
                                                <td>{report.company}</td>
                                                <td>{report.total}</td>
                                                <td>{report.applied}</td>
                                                <td>{report.underReview}</td>
                                                <td>{report.shortlisted}</td>
                                                <td>{report.rejected}</td>
                                                <td>{report.selected}</td>
                                            </tr>

                                        ))}

                                    </tbody>

                                </table>

                            </div>

                        )}

                    </div>

                    {/* Student-wise Reports */}
                    <div className="applications-summary">

                        <h2>Student-wise Application Report</h2>

                        {applications.length === 0 ? (

                            <p>No student applications are available yet.</p>

                        ) : (

                            <div className="report-table-wrapper">

                                <table className="report-table">

                                    <thead>
                                        <tr>
                                            <th>Student</th>
                                            <th>Roll Number</th>
                                            <th>Branch</th>
                                            <th>CGPA</th>
                                            <th>Company</th>
                                            <th>Job Role</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>

                                    <tbody>

                                        {applications.map((app, index) => (

                                            <tr
                                                key={`${app.studentEmail}-${app.jobId || app.company}-${index}`}
                                            >
                                                <td>{app.studentName}</td>
                                                <td>{app.rollNumber}</td>
                                                <td>{app.branch}</td>
                                                <td>{app.cgpa}</td>
                                                <td>{app.company || 'N/A'}</td>
                                                <td>{app.role || 'N/A'}</td>
                                                <td>
                                                    {app.status.charAt(0).toUpperCase() +
                                                        app.status.slice(1)}
                                                </td>
                                            </tr>

                                        ))}

                                    </tbody>

                                </table>

                            </div>

                        )}

                    </div>

                </>

            )}

        </div>

    )

}

export default PlacementReports
