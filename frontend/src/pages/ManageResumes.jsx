
import { useState, useEffect } from 'react'
import API_BASE_URL from '../config/api'

const API_URL = `${API_BASE_URL}/api/resumes`
const STUDENTS_API = `${API_BASE_URL}/api/admin/students`

function ManageResumes({ onBack }) {

  const [students, setStudents] = useState([])
  const [resumes, setResumes] = useState([])

  const [search, setSearch] = useState('')
  const [selectedResume, setSelectedResume] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)

  const [loading, setLoading] = useState(true)
  const [previewLoading, setPreviewLoading] = useState(false)
  const [error, setError] = useState('')

  // Get admin token
  function getAdminToken() {
    return localStorage.getItem('adminToken')
  }

  // Fetch students and resumes directly from MongoDB
  useEffect(() => {

    async function loadResumeData() {

      try {

        setLoading(true)
        setError('')

        const token = getAdminToken()

        if (!token) {
          throw new Error('Admin authentication required. Please log in again.')
        }

        const headers = {
          Authorization: `Bearer ${token}`
        }

        const [
          studentsResponse,
          resumesResponse
        ] = await Promise.all([

          fetch(STUDENTS_API, {
            method: 'GET',
            headers
          }),

          fetch(`${API_URL}/admin/all`, {
            method: 'GET',
            headers
          })

        ])

        const [
          studentsData,
          resumesData
        ] = await Promise.all([

          studentsResponse.json(),
          resumesResponse.json()

        ])

        if (!studentsResponse.ok || !studentsData.success) {
          throw new Error(
            studentsData.message || 'Failed to fetch registered students.'
          )
        }

        if (!resumesResponse.ok || !resumesData.success) {
          throw new Error(
            resumesData.message || 'Failed to fetch resumes.'
          )
        }

        setStudents(studentsData.students || [])
        setResumes(resumesData.resumes || [])

      } catch (error) {

        console.error('Resume loading error:', error)
        setError(error.message || 'Unable to load resume data.')

      } finally {

        setLoading(false)

      }

    }

    loadResumeData()

  }, [])

  // Create a map of uploaded resumes using student email
  const resumeMap = new Map(

    resumes.map(resume => {

      const email = (
        resume.email ||
        resume.studentEmail ||
        resume.student?.email ||
        ''
      ).toLowerCase()

      return [email, resume]

    })

  )

  // Combine all MongoDB students with their resume records
  const resumeList = students.map(student => {

    const email = student.email?.toLowerCase() || ''

    return {
      student,
      resume: resumeMap.get(email) || null
    }

  })

  // Search students
  const filteredResumes = resumeList.filter(item => {

    const name = item.student.name?.toLowerCase() || ''
    const rollNumber = item.student.rollNumber?.toLowerCase() || ''
    const email = item.student.email?.toLowerCase() || ''
    const branch = item.student.branch?.toLowerCase() || ''

    const searchValue = search.trim().toLowerCase()

    return (
      name.includes(searchValue) ||
      rollNumber.includes(searchValue) ||
      email.includes(searchValue) ||
      branch.includes(searchValue)
    )

  })

  // Preview resume
  async function handlePreview(resume) {

    try {

      const token = getAdminToken()

      if (!token) {
        window.alert('Admin authentication required. Please log in again.')
        return
      }

      setPreviewLoading(true)

      const response = await fetch(
        `${API_URL}/admin/${resume._id}/preview`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!response.ok) {

        const data = await response.json()

        throw new Error(data.message || 'Unable to preview resume.')

      }

      const blob = await response.blob()

      if (blob.type !== 'application/pdf') {
        throw new Error('The server did not return a valid PDF.')
      }

      const fileUrl = URL.createObjectURL(blob)

      setSelectedResume(resume)
      setPreviewUrl(fileUrl)

    } catch (error) {

      console.error('Resume preview error:', error)
      window.alert(error.message)

    } finally {

      setPreviewLoading(false)

    }

  }

  // Download resume
  async function handleDownload(resume) {

    try {

      const token = getAdminToken()

      if (!token) {
        window.alert('Admin authentication required. Please log in again.')
        return
      }

      const response = await fetch(
        `${API_URL}/admin/${resume._id}/download`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!response.ok) {

        const data = await response.json()

        throw new Error(data.message || 'Unable to download resume.')

      }

      const blob = await response.blob()

      const fileUrl = URL.createObjectURL(blob)

      const link = document.createElement('a')

      link.href = fileUrl
      link.download = resume.fileName || 'student-resume.pdf'

      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      // Release the temporary download URL
      window.setTimeout(() => {
        URL.revokeObjectURL(fileUrl)
      }, 1000)

    } catch (error) {

      console.error('Resume download error:', error)
      window.alert(error.message)

    }

  }

  // Close preview
  function closePreview() {

    setSelectedResume(null)
    setPreviewUrl(null)

  }

  // Release preview URL when it changes or component unmounts
  useEffect(() => {

    return () => {

      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }

    }

  }, [previewUrl])

  // Resume statistics
  const uploadedCount = resumeList.filter(
    item => item.resume !== null && item.resume.available !== false
  ).length

  const pendingCount = resumeList.length - uploadedCount

  return (

    <div className="manage-resumes">

      <h1>Student Resume Management</h1>

      <p>View and manage resumes uploaded by students.</p>

      {/* Resume Statistics */}
      <div className="resume-stats">

        <div className="resume-stat-card">
          <h2>{resumeList.length}</h2>
          <p>Total Students</p>
        </div>

        <div className="resume-stat-card">
          <h2>{uploadedCount}</h2>
          <p>Resumes Uploaded</p>
        </div>

        <div className="resume-stat-card">
          <h2>{pendingCount}</h2>
          <p>Pending Resumes</p>
        </div>

      </div>

      {/* Search */}
      <div className="resume-search">

        <input
          type="text"
          placeholder="Search by student name, roll number or email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          aria-label="Search student resumes"
        />

      </div>

      {/* Loading */}
      {loading && (
        <p>Loading student resumes...</p>
      )}

      {/* Error */}
      {!loading && error && (

        <div>

          <p style={{ color: 'red' }}>
            {error}
          </p>

          <button onClick={() => window.location.reload()}>
            Retry
          </button>

        </div>

      )}

      {/* Student Resume Table */}
      {!loading && !error && (

        <div className="resume-table-container">

          <table className="resume-table">

            <thead>
              <tr>
                <th>Student Name</th>
                <th>Roll Number</th>
                <th>Branch</th>
                <th>Email</th>
                <th>Resume Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {filteredResumes.length === 0 ? (

                <tr>
                  <td colSpan="6">
                    {resumeList.length === 0
                      ? 'No students registered yet.'
                      : 'No matching students found.'}
                  </td>
                </tr>

              ) : (

                filteredResumes.map((item, index) => {

                  const resume = item.resume

                  const fileAvailable =
                    resume && resume.available !== false

                  return (

                    <tr
                      key={
                        item.student._id ||
                        item.student.email ||
                        item.student.rollNumber ||
                        index
                      }
                    >

                      <td>{item.student.name}</td>

                      <td>{item.student.rollNumber}</td>

                      <td>{item.student.branch}</td>

                      <td>{item.student.email}</td>

                      <td>

                        {fileAvailable ? (

                          <span className="resume-uploaded">
                            Uploaded
                          </span>

                        ) : (

                          <span className="resume-pending">
                            {resume ? 'File Missing' : 'Not Uploaded'}
                          </span>

                        )}

                      </td>

                      <td>

                        {fileAvailable ? (

                          <div className="resume-admin-actions">

                            <button
                              onClick={() => handlePreview(resume)}
                              disabled={previewLoading}
                            >
                              {previewLoading ? 'Loading...' : 'Preview'}
                            </button>

                            <button
                              onClick={() => handleDownload(resume)}
                            >
                              Download
                            </button>

                          </div>

                        ) : (

                          <span>Not Available</span>

                        )}

                      </td>

                    </tr>

                  )

                })

              )}

            </tbody>

          </table>

        </div>

      )}

      {/* Resume Preview */}
      {selectedResume && previewUrl && (

        <div className="admin-resume-preview">

          <h2>Resume Preview</h2>

          <p>
            <strong>Student:</strong>{' '}
            {selectedResume.studentName || selectedResume.student?.name}
          </p>

          <p>
            <strong>File:</strong> {selectedResume.fileName}
          </p>

          <button
            onClick={() => handleDownload(selectedResume)}
          >
            Download Resume
          </button>

          <button
            onClick={closePreview}
          >
            Close Preview
          </button>

          <iframe
            src={previewUrl}
            title="Student Resume Preview"
            width="100%"
            height="600px"
            style={{ border: '1px solid #ccc' }}
          />

        </div>

      )}

      {/* Back Button */}
      <button
        className="resume-back-button"
        onClick={onBack}
      >
        Back to Dashboard
      </button>

    </div>

  )

}

export default ManageResumes
