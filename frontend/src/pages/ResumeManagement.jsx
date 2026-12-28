
import { useState, useEffect } from 'react'
import API_BASE_URL from '../config/api'

function ResumeManagement({ student }) {

  const [resume, setResume] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')
  const [selectedFile, setSelectedFile] = useState(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  function showMessage(text, type = 'success') {
    setMessage(text)
    setMessageType(type)
  }

  // Fetch resume details and preview from MongoDB
  async function fetchResume() {

    const token = localStorage.getItem('studentToken')

    if (!token) {
      showMessage('Please log in again.', 'error')
      setIsLoading(false)
      return
    }

    try {

      const response = await fetch(
        `${API_BASE_URL}/api/resumes`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch resume.')
      }

      if (data.resume) {

        setResume(data.resume)

        // Fetch PDF for preview
        const fileResponse = await fetch(
          `${API_BASE_URL}/api/resumes/download`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        if (!fileResponse.ok) {
          throw new Error('Unable to load resume preview.')
        }

        const blob = await fileResponse.blob()
        const url = URL.createObjectURL(blob)

        setPreviewUrl(previousUrl => {
          if (previousUrl) {
            URL.revokeObjectURL(previousUrl)
          }

          return url
        })

      } else {

        setResume(null)
        setPreviewUrl(previousUrl => {
          if (previousUrl) {
            URL.revokeObjectURL(previousUrl)
          }

          return ''
        })

      }

    } catch (error) {

      showMessage(error.message, 'error')

    } finally {

      setIsLoading(false)

    }
  }

  // Load resume when component opens
  useEffect(() => {

    fetchResume()

    return () => {
      setPreviewUrl(previousUrl => {
        if (previousUrl) {
          URL.revokeObjectURL(previousUrl)
        }

        return ''
      })
    }

  }, [])

  // Select and validate PDF file
  async function handleFileChange(e) {

    const file = e.target.files[0]

    setMessage('')
    setSelectedFile(null)

    if (!file) return

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      showMessage('Please select a PDF file only.', 'error')
      e.target.value = ''
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      showMessage('File size must not exceed 2 MB.', 'error')
      e.target.value = ''
      return
    }

    if (file.size === 0) {
      showMessage('The selected file is empty.', 'error')
      e.target.value = ''
      return
    }

    try {

      const header = await file.slice(0, 5).arrayBuffer()
      const signature = new TextDecoder().decode(header)

      if (signature !== '%PDF-') {
        showMessage('Invalid PDF file. Please select a valid PDF.', 'error')
        e.target.value = ''
        return
      }

      setSelectedFile(file)
      showMessage('PDF selected successfully.')

    } catch {

      showMessage('Unable to validate the selected file.', 'error')
      e.target.value = ''

    }
  }

  // Upload or replace resume in MongoDB
  async function handleUpload() {

    if (!selectedFile || isUploading) {
      showMessage('Please select a PDF resume first.', 'error')
      return
    }

    const token = localStorage.getItem('studentToken')

    if (!token) {
      showMessage('Please log in again.', 'error')
      return
    }

    setIsUploading(true)
    setMessage('Uploading resume...')

    try {

      const formData = new FormData()
      formData.append('resume', selectedFile)

      const response = await fetch(
        `${API_BASE_URL}/api/resumes/upload`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Resume upload failed.')
      }

      setSelectedFile(null)

      await fetchResume()

      showMessage('Resume uploaded successfully!')

    } catch (error) {

      showMessage(error.message, 'error')

    } finally {

      setIsUploading(false)

    }
  }

  // Download resume
  async function handleDownload() {

    const token = localStorage.getItem('studentToken')

    try {

      const response = await fetch(
        `${API_BASE_URL}/api/resumes/download`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!response.ok) {
        throw new Error('Unable to download resume.')
      }

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)

      const link = document.createElement('a')
      link.href = url
      link.download = resume.fileName || 'resume.pdf'

      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      URL.revokeObjectURL(url)

      showMessage('Resume downloaded successfully!')

    } catch (error) {

      showMessage(error.message, 'error')

    }
  }

  // Delete resume
  async function handleDelete() {

    const confirmDelete = window.confirm(
      'Are you sure you want to delete your resume?'
    )

    if (!confirmDelete) return

    const token = localStorage.getItem('studentToken')

    try {

      const response = await fetch(
        `${API_BASE_URL}/api/resumes`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Resume deletion failed.')
      }

      setResume(null)
      setSelectedFile(null)

      setPreviewUrl(previousUrl => {
        if (previousUrl) {
          URL.revokeObjectURL(previousUrl)
        }

        return ''
      })

      showMessage('Resume deleted successfully!')

    } catch (error) {

      showMessage(error.message, 'error')

    }
  }

  return (
    <div className="resume-page">

      <h1>Resume Management</h1>

      <p>
        Upload and manage your resume for placement opportunities.
      </p>

      <div className="resume-student-info">

        <h3>{student?.name}</h3>

        <p>Email: {student?.email}</p>

        <p>Roll Number: {student?.rollNumber}</p>

      </div>

      <div className="resume-upload-card">

        <h2>Upload Your Resume</h2>

        <p>Supported format: PDF (Maximum size: 2 MB)</p>

        <input
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleFileChange}
          disabled={isUploading}
        />

        {selectedFile && (
          <div className="selected-resume">

            <p>
              Selected File: {selectedFile.name}
            </p>

            <p>
              Size: {(selectedFile.size / 1024).toFixed(2)} KB
            </p>

          </div>
        )}

        <button
          onClick={handleUpload}
          disabled={!selectedFile || isUploading}
        >
          {isUploading
            ? 'Uploading...'
            : resume
              ? 'Replace Resume'
              : 'Upload Resume'}
        </button>

      </div>

      {message && (
        <p
          className={`resume-message ${messageType}`}
          role="status"
        >
          {message}
        </p>
      )}

      <div className="resume-details-card">

        <h2>My Uploaded Resume</h2>

        {isLoading ? (

          <p>Loading your resume...</p>

        ) : resume ? (

          <>

            <div className="resume-file-info">

              <h3>{resume.fileName}</h3>

              <p>
                File Size: {(resume.fileSize / 1024).toFixed(2)} KB
              </p>

              <p>
                Uploaded At: {new Date(resume.uploadedAt).toLocaleString()}
              </p>

            </div>

            <div className="resume-actions">

              <button onClick={handleDownload}>
                Download Resume
              </button>

              <button
                onClick={handleDelete}
                className="delete-resume-button"
              >
                Delete Resume
              </button>

            </div>

            <h3>Resume Preview</h3>

            {previewUrl ? (

              <iframe
                src={previewUrl}
                title="Resume Preview"
                width="100%"
                height="600px"
                style={{ border: '1px solid #ccc' }}
              />

            ) : (

              <p>Loading resume preview...</p>

            )}

          </>

        ) : (

          <p>No resume uploaded yet. Please upload your resume.</p>

        )}

      </div>

    </div>
  )
}

export default ResumeManagement
