
import { useState, useEffect } from 'react'
import API_BASE_URL from '../config/api'

function StudentNotifications({ student }) {

  const [notifications, setNotifications] = useState([])

  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)

  // Fetch notifications from MongoDB
  async function fetchNotifications() {

    const token = localStorage.getItem('studentToken')

    if (!token) {
      setMessage('Please log in again.')
      setLoading(false)
      return
    }

    try {

      const response = await fetch(
        `${API_BASE_URL}/api/notifications`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch notifications.')
      }

      setNotifications(data.notifications || [])
      setMessage('')

    } catch (error) {

      setMessage(error.message)

    } finally {

      setLoading(false)

    }
  }

  // Load notifications when component opens
  useEffect(() => {

    fetchNotifications()

  }, [student?.email])

  // API helper for notification actions
  async function notificationRequest(url, method = 'PATCH') {

    const token = localStorage.getItem('studentToken')

    if (!token) {
      throw new Error('Please log in again.')
    }

    const response = await fetch(
      `${API_BASE_URL}/api/notifications${url}`,
      {
        method,
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Notification action failed.')
    }

    return data
  }

  // Mark one notification as read
  async function markAsRead(id) {

    try {

      setProcessing(true)

      await notificationRequest(`/${id}/read`)

      await fetchNotifications()

    } catch (error) {

      setMessage(error.message)

    } finally {

      setProcessing(false)

    }
  }

  // Mark all notifications as read
  async function markAllAsRead() {

    try {

      setProcessing(true)

      await notificationRequest('/read-all')

      await fetchNotifications()

    } catch (error) {

      setMessage(error.message)

    } finally {

      setProcessing(false)

    }
  }

  // Delete one notification
  async function deleteNotification(id) {

    try {

      setProcessing(true)

      await notificationRequest(`/${id}`, 'DELETE')

      await fetchNotifications()

    } catch (error) {

      setMessage(error.message)

    } finally {

      setProcessing(false)

    }
  }

  // Clear all notifications
  async function clearAll() {

    if (!window.confirm('Delete all notifications?')) {
      return
    }

    try {

      setProcessing(true)

      await notificationRequest('', 'DELETE')

      setNotifications([])
      setMessage('')

    } catch (error) {

      setMessage(error.message)

    } finally {

      setProcessing(false)

    }
  }

  const unreadCount = notifications.filter(
    notification => !notification.read
  ).length

  return (
    <div className="notifications-page">

      <h1>My Notifications</h1>

      <p>Welcome, {student?.name}</p>

      {message && (
        <p className="notification-message" role="alert">
          {message}
        </p>
      )}

      {loading ? (

        <p>Loading notifications...</p>

      ) : (

        <>

          <div className="notification-summary">

            <h2>Notification Summary</h2>

            <p>Total Notifications: {notifications.length}</p>

            <p>Unread Notifications: {unreadCount}</p>

          </div>

          <div className="notification-header">

            <h2>All Notifications</h2>

            <div>

              <button
                onClick={markAllAsRead}
                disabled={unreadCount === 0 || processing}
              >
                Mark All as Read
              </button>

              <button
                onClick={clearAll}
                disabled={notifications.length === 0 || processing}
              >
                Clear All
              </button>

            </div>

          </div>

          {notifications.length === 0 ? (

            <div className="no-notifications">
              <h3>No Notifications Yet</h3>
              <p>You are all caught up!</p>
            </div>

          ) : (

            <div className="notifications-container">

              {notifications.map(notification => (

                <div
                  className={`notification-card ${
                    notification.read ? 'read' : 'unread'
                  }`}
                  key={notification._id}
                >

                  <div className="notification-content">

                    <div className="notification-title">

                      <h3>{notification.title}</h3>

                      {!notification.read && (
                        <span className="unread-badge">
                          New
                        </span>
                      )}

                    </div>

                    <p>{notification.message}</p>

                    <small>
                      {new Date(notification.date).toLocaleString()}
                    </small>

                  </div>

                  <div className="notification-actions">

                    {!notification.read && (

                      <button
                        onClick={() => markAsRead(notification._id)}
                        disabled={processing}
                      >
                        Mark as Read
                      </button>

                    )}

                    <button
                      className="notification-delete"
                      onClick={() => deleteNotification(notification._id)}
                      disabled={processing}
                    >
                      Delete
                    </button>

                  </div>

                </div>

              ))}

            </div>

          )}

        </>

      )}

    </div>
  )
}

export default StudentNotifications
