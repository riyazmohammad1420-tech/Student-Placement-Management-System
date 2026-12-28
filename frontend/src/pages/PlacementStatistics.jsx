
import { useState, useEffect, useCallback } from 'react'
import API_BASE_URL from '../config/api'

function PlacementStatistics({
    students = [],
    jobs = [],
    onBack
}) {

    const API_URL = `${API_BASE_URL}/api/admin/statistics`

    const [statistics, setStatistics] = useState({
        totalStudents: 0,
        totalJobs: 0,
        totalApplications: 0,
        shortlisted: 0,
        rejected: 0,
        selected: 0,
        pending: 0,
        shortlistRate: 0,
        selectionRate: 0,
        companyStats: [],
        branchStats: []
    })

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // Fetch statistics from MongoDB through backend API
    const fetchStatistics = useCallback(async () => {

        try {

            setError('')

            const token = localStorage.getItem('adminToken')

            if (!token) {
                setError('Admin authentication required. Please login again.')
                setLoading(false)
                return
            }

            const response = await fetch(API_URL, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })

            const data = await response.json()

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || 'Unable to fetch statistics.'
                )
            }

            setStatistics(data.statistics)

        } catch (error) {

            console.error('Statistics Fetch Error:', error)

            setError(
                error.message || 'Something went wrong while fetching statistics.'
            )

        } finally {

            setLoading(false)

        }

    }, [])

    // Load statistics when component opens
    useEffect(() => {

        fetchStatistics()

    }, [fetchStatistics])

    // Refresh statistics when admin returns to the page
    useEffect(() => {

        function handleFocus() {
            fetchStatistics()
        }

        window.addEventListener('focus', handleFocus)

        return () => {
            window.removeEventListener('focus', handleFocus)
        }

    }, [fetchStatistics])

    // Get statistics from backend
    const {
        totalStudents,
        totalJobs,
        totalApplications,
        shortlisted,
        rejected,
        selected,
        pending,
        shortlistRate,
        selectionRate,
        companyStats,
        branchStats
    } = statistics

    // Maximum values for charts
    const maxCompanyApplications = Math.max(
        1,
        ...companyStats.map(item => item.total)
    )

    const maxBranchApplications = Math.max(
        1,
        ...branchStats.map(item => item.applications)
    )

    return (

        <div className="placement-statistics">

            <h1>Placement Statistics Dashboard</h1>

            <p>
                Analyze student applications and placement activities.
            </p>

            {loading ? (

                <p>Loading placement statistics...</p>

            ) : error ? (

                <div>
                    <p>{error}</p>

                    <button onClick={fetchStatistics}>
                        Retry
                    </button>
                </div>

            ) : (

                <>

                    {/* Main Statistics */}
                    <div className="statistics-grid">

                        <div className="statistics-card">
                            <h3>Total Students</h3>
                            <h2>{totalStudents}</h2>
                        </div>

                        <div className="statistics-card">
                            <h3>Available Jobs</h3>
                            <h2>{totalJobs}</h2>
                        </div>

                        <div className="statistics-card">
                            <h3>Total Applications</h3>
                            <h2>{totalApplications}</h2>
                        </div>

                        <div className="statistics-card">
                            <h3>Shortlisted</h3>
                            <h2>{shortlisted}</h2>
                        </div>

                    </div>

                    {/* Application Status */}
                    <h2>Application Status Overview</h2>

                    <div className="status-statistics">

                        <div className="status-box pending-box">
                            <h3>Pending</h3>
                            <h2>{pending}</h2>
                        </div>

                        <div className="status-box shortlisted-box">
                            <h3>Shortlisted</h3>
                            <h2>{shortlisted}</h2>
                        </div>

                        <div className="status-box rejected-box">
                            <h3>Rejected</h3>
                            <h2>{rejected}</h2>
                        </div>

                        <div className="status-box selected-box">
                            <h3>Selected</h3>
                            <h2>{selected}</h2>
                        </div>

                    </div>

                    {/* Shortlisting Rate */}
                    <div className="shortlist-rate-card">

                        <h2>Shortlisting Rate</h2>

                        <h1>{Number(shortlistRate).toFixed(1)}%</h1>

                        <div className="progress-background">
                            <div
                                className="progress-fill"
                                style={{
                                    width: `${Math.min(100, Math.max(0, shortlistRate))}%`
                                }}
                            ></div>
                        </div>

                        <p>
                            Percentage of applications shortlisted by the Admin.
                        </p>

                    </div>

                    {/* Selection Rate */}
                    <div className="shortlist-rate-card">

                        <h2>Selection Rate</h2>

                        <h1>{Number(selectionRate).toFixed(1)}%</h1>

                        <div className="progress-background">
                            <div
                                className="progress-fill"
                                style={{
                                    width: `${Math.min(100, Math.max(0, selectionRate))}%`
                                }}
                            ></div>
                        </div>

                        <p>
                            Percentage of applications resulting in student selection.
                        </p>

                    </div>

                    {/* Company-wise Statistics */}
                    <h2>Company-wise Application Statistics</h2>

                    <div className="chart-container">

                        {companyStats.length === 0 ? (

                            <p>No company data available.</p>

                        ) : (

                            companyStats.map((company, index) => (

                                <div
                                    className="chart-item"
                                    key={`${company.company}-${index}`}
                                >

                                    <div className="chart-label">
                                        <strong>{company.company}</strong>
                                        <span>{company.total} Applications</span>
                                    </div>

                                    <div className="chart-background">
                                        <div
                                            className="chart-fill"
                                            style={{
                                                width: `${
                                                    (company.total / maxCompanyApplications) * 100
                                                }%`
                                            }}
                                        ></div>
                                    </div>

                                    <p>
                                        Shortlisted: {company.shortlisted} |
                                        Rejected: {company.rejected} |
                                        Selected: {company.selected}
                                    </p>

                                </div>

                            ))

                        )}

                    </div>

                    {/* Branch-wise Statistics */}
                    <h2>Branch-wise Application Statistics</h2>

                    <div className="chart-container">

                        {branchStats.length === 0 ? (

                            <p>No student branch data available.</p>

                        ) : (

                            branchStats.map(branch => (

                                <div
                                    className="chart-item"
                                    key={branch.branch}
                                >

                                    <div className="chart-label">
                                        <strong>{branch.branch}</strong>
                                        <span>{branch.applications} Applications</span>
                                    </div>

                                    <div className="chart-background">
                                        <div
                                            className="chart-fill branch-fill"
                                            style={{
                                                width: `${
                                                    (branch.applications / maxBranchApplications) * 100
                                                }%`
                                            }}
                                        ></div>
                                    </div>

                                    <p>
                                        Students: {branch.students} |
                                        Shortlisted: {branch.shortlisted} |
                                        Selected: {branch.selected}
                                    </p>

                                </div>

                            ))

                        )}

                    </div>

                </>

            )}

            {/* Back Button */}
            <button
                className="back-button"
                onClick={onBack}
            >
                Back to Admin Dashboard
            </button>

        </div>

    )

}

export default PlacementStatistics
