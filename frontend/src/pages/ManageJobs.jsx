
import { useState, useEffect } from 'react'
import API_BASE_URL from '../config/api'

const API_URL = `${API_BASE_URL}/api/jobs`

const createEmptyJob = () => ({
  company: '',
  role: '',
  location: '',
  salary: '',
  minCGPA: '',
  branches: [],
  description: '',
  skills: []
})

function ManageJobs({ onBack }) {

  const [jobs, setJobs] = useState([])
  const [formData, setFormData] = useState(createEmptyJob)
  const [editingId, setEditingId] = useState(null)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  // Get admin token
  const getToken = () => localStorage.getItem('adminToken')

  // Display feedback messages
  function showMessage(text, type = 'success') {
    setMessage(text)
    setMessageType(type)
  }

  // Fetch jobs from MongoDB
  async function fetchJobs() {
    try {
      setLoading(true)

      const response = await fetch(API_URL)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch jobs.')
      }

      const jobList = Array.isArray(data)
        ? data
        : data.jobs || data.data || []

      setJobs(jobList)

    } catch (error) {
      showMessage(error.message || 'Failed to load jobs.', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchJobs()
  }, [])

  // Handle normal input changes
  function handleChange(event) {
    const { name, value } = event.target

    setFormData(previous => ({
      ...previous,
      [name]: value
    }))
  }

  // Convert comma-separated text into an array
  function parseList(value, uppercase = false) {
    const items = value
      .split(',')
      .map(item => item.trim())
      .filter(Boolean)
      .map(item => uppercase ? item.toUpperCase() : item)

    return [...new Set(items)]
  }

  // Add or update job
  async function handleSubmit(event) {
    event.preventDefault()

    const company = formData.company.trim()
    const role = formData.role.trim()
    const location = formData.location.trim()
    const salary = formData.salary.trim()
    const description = formData.description.trim()
    const minCGPA = Number(formData.minCGPA)

    if (
      !company ||
      !role ||
      !location ||
      !salary ||
      !description ||
      formData.minCGPA.trim() === ''
    ) {
      showMessage('Please fill in all required fields.', 'error')
      return
    }

    if (
      !Number.isFinite(minCGPA) ||
      minCGPA < 0 ||
      minCGPA > 10
    ) {
      showMessage(
        'Minimum CGPA must be between 0 and 10.',
        'error'
      )
      return
    }

    const branches = [...new Set(
      formData.branches
        .map(branch => branch.trim().toUpperCase())
        .filter(Boolean)
    )]

    if (branches.length === 0) {
      showMessage(
        'Please enter at least one eligible branch.',
        'error'
      )
      return
    }

    const skills = [...new Set(
      formData.skills
        .map(skill => skill.trim())
        .filter(Boolean)
    )]

    if (skills.length === 0) {
      showMessage(
        'Please enter at least one required skill.',
        'error'
      )
      return
    }

    const token = getToken()

    if (!token) {
      showMessage(
        'Admin session expired. Please login again.',
        'error'
      )
      return
    }

    const jobData = {
      company,
      role,
      location,
      salary,
      minCGPA,
      branches,
      description,
      skills
    }

    const isEditing = editingId !== null

    try {
      setSaving(true)

      const response = await fetch(
        isEditing
          ? `${API_URL}/${editingId}`
          : API_URL,
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(jobData)
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to save job.'
        )
      }

      await fetchJobs()

      setFormData(createEmptyJob())
      setEditingId(null)

      showMessage(
        isEditing
          ? 'Job updated successfully!'
          : 'Job added successfully!'
      )

    } catch (error) {
      showMessage(error.message || 'Failed to save job.', 'error')
    } finally {
      setSaving(false)
    }
  }

  // Load job details into the form
  function handleEdit(job) {
    setFormData({
      company: job.company || '',
      role: job.role || '',
      location: job.location || '',
      salary: job.salary || '',
      minCGPA: String(job.minCGPA ?? ''),
      branches: Array.isArray(job.branches)
        ? [...job.branches]
        : [],
      description: job.description || '',
      skills: Array.isArray(job.skills)
        ? [...job.skills]
        : []
    })

    setEditingId(job._id)

    showMessage('Editing selected job.')

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  // Cancel editing
  function cancelEdit() {
    setFormData(createEmptyJob())
    setEditingId(null)
    setMessage('')
  }

  // Delete job from MongoDB
  async function handleDelete(id) {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this job?'
    )

    if (!confirmDelete) return

    const token = getToken()

    if (!token) {
      showMessage(
        'Admin session expired. Please login again.',
        'error'
      )
      return
    }

    try {
      setDeletingId(id)

      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to delete job.'
        )
      }

      await fetchJobs()

      if (editingId === id) {
        setFormData(createEmptyJob())
        setEditingId(null)
      }

      showMessage('Job deleted successfully!')

    } catch (error) {
      showMessage(error.message || 'Failed to delete job.', 'error')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="manage-jobs">

      <h1>Manage Jobs</h1>

      <p>Add and manage placement opportunities.</p>

      {/* Job Summary */}
      <div className="job-summary">
        <h2>Total Job Openings</h2>
        <h1>{jobs.length}</h1>
      </div>

      {/* Add / Edit Job Form */}
      <div className="job-form-container">

        <h2>
          {editingId !== null ? 'Edit Job' : 'Add New Job'}
        </h2>

        <form
          onSubmit={handleSubmit}
          className="admin-job-form"
        >

          <input
            type="text"
            name="company"
            placeholder="Company Name"
            value={formData.company}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="role"
            placeholder="Job Role"
            value={formData.role}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="location"
            placeholder="Job Location"
            value={formData.location}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="salary"
            placeholder="Salary (e.g. 6 LPA)"
            value={formData.salary}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="minCGPA"
            placeholder="Minimum CGPA"
            min="0"
            max="10"
            step="0.01"
            value={formData.minCGPA}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            placeholder="Eligible branches (e.g. CSE, IT, ECE)"
            value={formData.branches.join(', ')}
            onChange={event =>
              setFormData(previous => ({
                ...previous,
                branches: parseList(event.target.value, true)
              }))
            }
            required
          />

          <textarea
            name="description"
            placeholder="Job Description"
            value={formData.description}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            placeholder="Required skills (e.g. Java, SQL, Python)"
            value={formData.skills.join(', ')}
            onChange={event =>
              setFormData(previous => ({
                ...previous,
                skills: parseList(event.target.value)
              }))
            }
            required
          />

          <button type="submit" disabled={saving}>
            {saving
              ? 'Saving...'
              : editingId !== null
                ? 'Update Job'
                : 'Add Job'}
          </button>

          {editingId !== null && (
            <button
              type="button"
              onClick={cancelEdit}
            >
              Cancel Edit
            </button>
          )}

        </form>

        {message && (
          <p
            className={`job-admin-message ${messageType}`}
            role="status"
          >
            {message}
          </p>
        )}

      </div>

      {/* All Job Openings */}
      <h2>All Job Openings</h2>

      <div className="admin-jobs-list">

        {loading ? (

          <p>Loading jobs...</p>

        ) : jobs.length === 0 ? (

          <p>No jobs added yet. Add your first job above.</p>

        ) : (

          jobs.map(job => (

            <div
              className="admin-job-card"
              key={job._id}
            >

              <h2>{job.company}</h2>

              <h3>{job.role}</h3>

              <p>
                <strong>Location:</strong> {job.location}
              </p>

              <p>
                <strong>Salary:</strong> {job.salary}
              </p>

              <p>
                <strong>Minimum CGPA:</strong> {job.minCGPA}
              </p>

              <p>
                <strong>Branches:</strong>{' '}
                {Array.isArray(job.branches)
                  ? job.branches.join(', ')
                  : 'Not specified'}
              </p>

              <p>
                <strong>Skills:</strong>{' '}
                {Array.isArray(job.skills)
                  ? job.skills.join(', ')
                  : 'Not specified'}
              </p>

              <p>{job.description}</p>

              <button
                onClick={() => handleEdit(job)}
                disabled={deletingId === job._id}
              >
                Edit
              </button>

              <button
                className="delete-button"
                onClick={() => handleDelete(job._id)}
                disabled={deletingId === job._id}
              >
                {deletingId === job._id ? 'Deleting...' : 'Delete'}
              </button>

            </div>

          ))

        )}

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

export default ManageJobs
