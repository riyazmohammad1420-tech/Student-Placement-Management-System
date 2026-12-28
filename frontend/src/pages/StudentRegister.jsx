
import { useState } from 'react'
import API_BASE_URL from '../config/api'

function StudentRegister() {

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    rollNumber: '',
    branch: '',
    cgpa: '',
    password: '',
    confirmPassword: ''
  })

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('error')
  const [loading, setLoading] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target

    setFormData(prev => ({
      ...prev,
      [name]: value
    }))

    setMessage('')
  }

  function showMessage(text, type = 'error') {
    setMessage(text)
    setMessageType(type)
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (loading) return

    const name = formData.name.trim()
    const email = formData.email.trim().toLowerCase()
    const rollNumber = formData.rollNumber.trim()
    const cgpa = Number(formData.cgpa)

    if (
      !name ||
      !email ||
      !rollNumber ||
      !formData.branch ||
      formData.cgpa === '' ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      showMessage('Please fill in all required fields.')
      return
    }

    if (
      !Number.isFinite(cgpa) ||
      cgpa < 0 ||
      cgpa > 10
    ) {
      showMessage('CGPA must be between 0 and 10.')
      return
    }

    if (formData.password.length < 8) {
      showMessage('Password must contain at least 8 characters.')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      showMessage('Passwords do not match!')
      return
    }

    const studentData = {
      name,
      email,
      rollNumber,
      branch: formData.branch,
      cgpa,
      password: formData.password
    }

    try {

      setLoading(true)
      setMessage('')

      const response = await fetch(
        `${API_BASE_URL}/api/students/register`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(studentData)
        }
      )

      const data = await response.json()

      if (!response.ok) {
        showMessage(
          data.message || 'Registration failed. Please try again.'
        )
        return
      }

      showMessage(
        'Registration successful! Please log in.',
        'success'
      )

      setFormData({
        name: '',
        email: '',
        rollNumber: '',
        branch: '',
        cgpa: '',
        password: '',
        confirmPassword: ''
      })

      setShowPassword(false)
      setShowConfirmPassword(false)

    } catch (error) {

      console.error('Registration Error:', error)

      showMessage(
        'Unable to connect to the server. Please try again.'
      )

    } finally {
      setLoading(false)
    }
  }

  // Reusable password visibility button
  function PasswordEye({ visible, onClick, label }) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={visible ? `Hide ${label}` : `Show ${label}`}
        title={visible ? 'Hide password' : 'Show password'}
        style={{
          position: 'absolute',
          right: '10px',
          top: '50%',
          transform: 'translateY(-50%)',
          border: 'none',
          background: 'transparent',
          cursor: 'pointer',
          fontSize: '19px',
          padding: '5px',
          lineHeight: 1
        }}
      >
        {visible ? '🙈' : '👁️'}
      </button>
    )
  }

  return (
    <div className="register-page">

      <h1>Student Registration</h1>

      <p>Create your student placement portal account.</p>

      <form
        onSubmit={handleSubmit}
        className="register-form"
      >

        <div className="form-group">
          <label htmlFor="name">Full Name</label>

          <input
            id="name"
            type="text"
            name="name"
            placeholder="Enter Full Name"
            value={formData.name}
            onChange={handleChange}
            autoComplete="name"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">Email Address</label>

          <input
            id="email"
            type="email"
            name="email"
            placeholder="Enter Email Address"
            value={formData.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="rollNumber">Roll Number</label>

          <input
            id="rollNumber"
            type="text"
            name="rollNumber"
            placeholder="Enter Roll Number"
            value={formData.rollNumber}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="branch">Branch</label>

          <select
            id="branch"
            name="branch"
            value={formData.branch}
            onChange={handleChange}
            required
          >
            <option value="">Select Branch</option>
            <option value="CSE">Computer Science Engineering</option>
            <option value="IT">Information Technology</option>
            <option value="ECE">Electronics and Communication</option>
            <option value="EEE">Electrical and Electronics</option>
            <option value="MECH">Mechanical Engineering</option>
            <option value="CIVIL">Civil Engineering</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="cgpa">CGPA</label>

          <input
            id="cgpa"
            type="number"
            name="cgpa"
            placeholder="Enter CGPA"
            min="0"
            max="10"
            step="0.01"
            value={formData.cgpa}
            onChange={handleChange}
            required
          />
        </div>

        {/* Create Password */}
        <div className="form-group">
          <label htmlFor="password">Create Password</label>

          <div style={{ position: 'relative' }}>
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="Create Password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="new-password"
              minLength="8"
              required
              style={{ paddingRight: '45px' }}
            />

            <PasswordEye
              visible={showPassword}
              onClick={() => setShowPassword(prev => !prev)}
              label="password"
            />
          </div>
        </div>

        {/* Confirm Password */}
        <div className="form-group">
          <label htmlFor="confirmPassword">
            Confirm Password
          </label>

          <div style={{ position: 'relative' }}>
            <input
              id="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              name="confirmPassword"
              placeholder="Confirm Password"
              value={formData.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
              minLength="8"
              required
              style={{ paddingRight: '45px' }}
            />

            <PasswordEye
              visible={showConfirmPassword}
              onClick={() => setShowConfirmPassword(prev => !prev)}
              label="confirm password"
            />
          </div>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Registering...' : 'Register'}
        </button>

      </form>

      {message && (
        <p
          role="alert"
          style={{
            color: messageType === 'success' ? '#15803d' : '#dc2626',
            marginTop: '15px',
            fontWeight: '600'
          }}
        >
          {message}
        </p>
      )}

    </div>
  )
}

export default StudentRegister
