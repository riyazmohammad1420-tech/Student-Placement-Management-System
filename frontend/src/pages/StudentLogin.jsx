
import { useState } from 'react'
import API_BASE_URL from '../config/api'

function StudentLogin({
  onRegister,
  onLoginSuccess
}) {

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(event) {
    event.preventDefault()

    if (loading) return

    setMessage('')

    if (!email.trim() || !password) {
      setMessage('Please enter email and password.')
      return
    }

    try {

      setLoading(true)

      const response = await fetch(
        `${API_BASE_URL}/api/students/login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Invalid email or password.')
        return
      }

      localStorage.setItem('studentToken', data.token)

      setPassword('')
      setShowPassword(false)
      setMessage('')

      onLoginSuccess(data.student)

    } catch (error) {

      console.error('Login Error:', error)

      setMessage(
        'Unable to connect to the server. Please try again.'
      )

    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">

      <h1>Student Login</h1>

      <p>Login to access your placement dashboard.</p>

      <form onSubmit={handleLogin}>

        <div className="form-group">

          <label htmlFor="student-email">
            Email Address
          </label>

          <input
            id="student-email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            autoComplete="username"
            required
          />

        </div>

        <div className="form-group">

          <label htmlFor="student-password">
            Password
          </label>

          <div
            style={{
              position: 'relative',
              width: 'fit-content',
              margin: '0 auto'
            }}
          >

            <input
              id="student-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              style={{ paddingRight: '45px' }}
            />

            <button
              type="button"
              onClick={() => setShowPassword(prev => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              title={showPassword ? 'Hide password' : 'Show password'}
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
              {showPassword ? '🙈' : '👁️'}
            </button>

          </div>

        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>

      </form>

      {message && (
        <p
          role="alert"
          style={{ color: '#dc2626', marginTop: '15px' }}
        >
          {message}
        </p>
      )}

      <div className="register-link">

        <p>Don't have an account?</p>

        <button
          type="button"
          onClick={onRegister}
        >
          Create New Account
        </button>

      </div>

    </div>
  )
}

export default StudentLogin
