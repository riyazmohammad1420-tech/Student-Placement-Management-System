
import { useState } from 'react'
import API_BASE_URL from '../config/api'

function AdminLogin({ onLoginSuccess }) {

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {

    event.preventDefault()

    if (loading) return

    setMessage('')
    setLoading(true)

    try {

      const response = await fetch(`${API_BASE_URL}/api/admin/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email,
          password
        })
      })

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Admin login failed!')
        return
      }

      // Store only the admin authentication token
      localStorage.setItem('adminToken', data.token)

      setPassword('')
      setShowPassword(false)
      setMessage('')

      onLoginSuccess(data.admin)

    } catch (error) {

      console.error('Admin Login Error:', error)
      setMessage('Unable to connect to server. Please try again.')

    } finally {

      setLoading(false)

    }

  }

  return (
    <div className="login-page">

      <h1>Admin Login</h1>

      <p>Login to access the Admin Portal</p>

      <form onSubmit={handleSubmit} className="login-form">

        <input
          type="email"
          placeholder="Enter Admin Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="username"
          required
        />

        <div style={{ position: 'relative' }}>

          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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

        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Admin Login'}
        </button>

      </form>

      {message && (
        <p style={{ color: 'red' }}>{message}</p>
      )}

    </div>
  )
}

export default AdminLogin
