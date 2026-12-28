
import { useState } from 'react'

import ManageStudents from './ManageStudents'
import ManageJobs from './ManageJobs'
import ManageApplications from './ManageApplications'
import PlacementStatistics from './PlacementStatistics'
import ManageResumes from './ManageResumes'
import AdminNotifications from './AdminNotifications'
import PlacementReports from './PlacementReports'
import AdvancedAnalytics from './AdvancedAnalytics'

function AdminDashboard({ onLogout }) {

  const [currentView, setCurrentView] = useState('dashboard')

  // Return to the main Admin Dashboard
  function goToDashboard() {
    setCurrentView('dashboard')
  }

  // Manage Students
  if (currentView === 'students') {
    return (
      <ManageStudents
        onBack={goToDashboard}
      />
    )
  }

  // Manage Jobs
  if (currentView === 'jobs') {
    return (
      <ManageJobs
        onBack={goToDashboard}
      />
    )
  }

  // Manage Applications
  if (currentView === 'applications') {
    return (
      <ManageApplications
        onBack={goToDashboard}
      />
    )
  }

  // Placement Statistics
  if (currentView === 'statistics') {
    return (
      <PlacementStatistics
        onBack={goToDashboard}
      />
    )
  }

  // Manage Resumes
  if (currentView === 'resumes') {
    return (
      <ManageResumes
        onBack={goToDashboard}
      />
    )
  }

  // Admin Notifications
  if (currentView === 'notifications') {
    return (
      <AdminNotifications
        onBack={goToDashboard}
      />
    )
  }

  // Placement Reports
  if (currentView === 'reports') {
    return (
      <PlacementReports
        onBack={goToDashboard}
      />
    )
  }

  // Advanced Analytics
  if (currentView === 'analytics') {
    return (
      <AdvancedAnalytics
        onBack={goToDashboard}
      />
    )
  }

  // Main Admin Dashboard
  return (
    <main className="admin-dashboard">

      <h1>Admin Dashboard</h1>

      <p>
        Welcome to the College Placement Administration Portal
      </p>

      <section className="admin-welcome">

        <h2>Welcome, Administrator!</h2>

        <p>
          Manage students, jobs, resumes and placement activities.
        </p>

      </section>

      <section className="admin-cards">

        <div className="admin-card">
          <h2>Manage Students</h2>
          <p>View and manage registered students.</p>
          <button onClick={() => setCurrentView('students')}>
            View Students
          </button>
        </div>

        <div className="admin-card">
          <h2>Manage Jobs</h2>
          <p>Add, edit and delete placement opportunities.</p>
          <button onClick={() => setCurrentView('jobs')}>
            Manage Jobs
          </button>
        </div>

        <div className="admin-card">
          <h2>Applications</h2>
          <p>View, shortlist, reject and select student applications.</p>
          <button onClick={() => setCurrentView('applications')}>
            View Applications
          </button>
        </div>

        <div className="admin-card">
          <h2>Placement Statistics</h2>
          <p>Monitor student placement progress.</p>
          <button onClick={() => setCurrentView('statistics')}>
            View Statistics
          </button>
        </div>

        <div className="admin-card">
          <h2>Manage Resumes</h2>
          <p>View, preview and download student resumes.</p>
          <button onClick={() => setCurrentView('resumes')}>
            Manage Resumes
          </button>
        </div>

        <div className="admin-card">
          <h2>Admin Notifications</h2>
          <p>
            Send placement announcements and important updates to students.
          </p>
          <button onClick={() => setCurrentView('notifications')}>
            Manage Notifications
          </button>
        </div>

        <div className="admin-card">
          <h2>Placement Reports</h2>
          <p>
            View placement reports, company-wise statistics and download CSV reports.
          </p>
          <button onClick={() => setCurrentView('reports')}>
            View Reports
          </button>
        </div>

        <div className="admin-card">
          <h2>Advanced Analytics</h2>
          <p>
            View visual charts, placement insights and performance indicators.
          </p>
          <button onClick={() => setCurrentView('analytics')}>
            View Analytics
          </button>
        </div>

      </section>

      <button
        type="button"
        className="logout-button"
        onClick={onLogout}
      >
        Logout
      </button>

    </main>
  )
}

export default AdminDashboard
