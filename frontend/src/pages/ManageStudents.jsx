
import { useState, useEffect } from 'react'
import API_BASE_URL from '../config/api'

const API_URL = `${API_BASE_URL}/api/admin/students`

function ManageStudents({ onBack }) {

  const [students, setStudents] = useState([])
  const [search, setSearch] = useState('')
  const [selectedEmail, setSelectedEmail] = useState(null)
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)
  const [message, setMessage] = useState('')

  const token = localStorage.getItem('adminToken')

  // Fetch students from MongoDB
  async function fetchStudents() {
    try {
      setLoading(true)
      setMessage('')

      const response = await fetch(
        API_URL,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch students.')
      }

      setStudents(data.students || [])

    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStudents()
  }, [])

  // Selected student details
  const selectedStudent = students.find(
    (student) =>
      student.email?.toLowerCase() === selectedEmail
  ) || null

  // Search students
  const filteredStudents = students.filter((student) => {
    const searchText = search.trim().toLowerCase()

    return (
      String(student.name || '').toLowerCase().includes(searchText) ||
      String(student.rollNumber || '').toLowerCase().includes(searchText) ||
      String(student.email || '').toLowerCase().includes(searchText) ||
      String(student.branch || '').toLowerCase().includes(searchText)
    )
  })

  // Delete student from MongoDB
  async function handleDelete(student) {

    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${student.name}'s account?`
    )

    if (!confirmDelete) return

    try {
      setDeleting(true)
      setMessage('')

      const response = await fetch(
        `${API_URL}/${student._id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to delete student.')
      }

      setStudents((previousStudents) =>
        previousStudents.filter(
          (item) => item._id !== student._id
        )
      )

      if (selectedEmail === student.email?.toLowerCase()) {
        setSelectedEmail(null)
      }

      setMessage('Student deleted successfully!')

    } catch (error) {
      setMessage(error.message)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="manage-students">

      <h1>Manage Students</h1>

      <p>View and manage registered student accounts.</p>

      {/* Student Summary */}
      <div className="student-summary">
        <h2>Total Registered Students</h2>
        <h1>{students.length}</h1>
      </div>

      {/* Messages */}
      {message && (
        <p role="status">{message}</p>
      )}

      {/* Search */}
      <input
        type="text"
        className="student-search"
        placeholder="Search by name, email, roll number or branch..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        aria-label="Search students"
      />

      {/* Selected Student Details */}
      {selectedStudent && (
        <div className="student-details">

          <h2>Student Details</h2>

          <p>
            <strong>Full Name:</strong> {selectedStudent.name}
          </p>

          <p>
            <strong>Email:</strong> {selectedStudent.email}
          </p>

          <p>
            <strong>Roll Number:</strong> {selectedStudent.rollNumber}
          </p>

          <p>
            <strong>Branch:</strong> {selectedStudent.branch}
          </p>

          <p>
            <strong>CGPA:</strong> {selectedStudent.cgpa}
          </p>

          <button
            className="delete-button"
            onClick={() => handleDelete(selectedStudent)}
            disabled={deleting}
          >
            {deleting ? 'Deleting...' : 'Delete Student'}
          </button>

          <button
            onClick={() => setSelectedEmail(null)}
          >
            Close Details
          </button>

        </div>
      )}

      {/* Students Table */}
      <div className="students-table-container">

        <table className="students-table">

          <thead>
            <tr>
              <th>S.No</th>
              <th>Name</th>
              <th>Roll Number</th>
              <th>Email</th>
              <th>Branch</th>
              <th>CGPA</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>

            {loading ? (

              <tr>
                <td colSpan="7">Loading students...</td>
              </tr>

            ) : filteredStudents.length === 0 ? (

              <tr>
                <td colSpan="7">
                  {students.length === 0
                    ? 'No students registered yet.'
                    : 'No matching students found.'}
                </td>
              </tr>

            ) : (

              filteredStudents.map((student, index) => (

                <tr key={student._id}>

                  <td>{index + 1}</td>

                  <td>{student.name}</td>

                  <td>{student.rollNumber}</td>

                  <td>{student.email}</td>

                  <td>{student.branch}</td>

                  <td>{student.cgpa}</td>

                  <td>

                    <button
                      className="view-button"
                      onClick={() =>
                        setSelectedEmail(student.email?.toLowerCase())
                      }
                    >
                      View
                    </button>

                    <button
                      className="delete-button"
                      onClick={() => handleDelete(student)}
                      disabled={deleting}
                    >
                      Delete
                    </button>

                  </td>

                </tr>

              ))

            )}

          </tbody>

        </table>

      </div>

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

export default ManageStudents
