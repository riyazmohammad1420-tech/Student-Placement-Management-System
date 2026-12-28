
const express = require('express')
const jwt = require('jsonwebtoken')

const Notification = require('../models/Notification')
const Student = require('../models/Student')
const AdminAnnouncement = require('../models/AdminAnnouncement')
const adminAuth = require('../middleware/adminAuth')

const router = express.Router()


// ==========================================
// STUDENT AUTHENTICATION
// ==========================================

function verifyToken(req, res, next) {

    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            success: false,
            message: 'Authentication required.'
        })
    }

    const token = authHeader.split(' ')[1]

    try {

        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        if (decoded.role !== 'student') {
            return res.status(403).json({
                success: false,
                message: 'Student access only.'
            })
        }

        req.studentId = decoded.id
        next()

    } catch (error) {

        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token.'
        })

    }
}


// ==========================================
// ADMIN: SEND ANNOUNCEMENT
// POST /api/notifications/admin/send
// ==========================================

router.post('/admin/send', adminAuth, async (req, res) => {

    try {

        const { title, message, recipient } = req.body

        if (!title?.trim() || !message?.trim() || !recipient) {
            return res.status(400).json({
                success: false,
                message: 'Title, message and recipient are required.'
            })
        }

        let students

        if (recipient === 'all') {

            students = await Student.find().select('_id name email')

        } else {

            const student = await Student.findOne({
                email: recipient.toLowerCase().trim()
            }).select('_id name email')

            students = student ? [student] : []

        }

        if (students.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No registered students found for the selected recipient.'
            })
        }

        const announcementId = new AdminAnnouncement({
            title: title.trim(),
            message: message.trim(),
            recipient: recipient === 'all'
                ? 'All Students'
                : students[0].name,
            recipientCount: students.length,
            notificationIds: []
        })

        const notifications = students.map(student => ({
            student: student._id,
            title: title.trim(),
            message: message.trim(),
            type: 'info'
        }))

        const createdNotifications = await Notification.insertMany(notifications)

        announcementId.notificationIds = createdNotifications.map(
            notification => notification._id
        )

        await announcementId.save()

        res.status(201).json({
            success: true,
            message: 'Announcement sent successfully.',
            recipientCount: students.length,
            announcement: announcementId
        })

    } catch (error) {

        console.error('Admin announcement error:', error)

        res.status(500).json({
            success: false,
            message: 'Failed to send announcement.',
            error: error.message
        })

    }

})


// ==========================================
// ADMIN: GET ANNOUNCEMENT HISTORY
// GET /api/notifications/admin/all
// ==========================================

router.get('/admin/all', adminAuth, async (req, res) => {

    try {

        const announcements = await AdminAnnouncement.find()
            .sort({ date: -1 })

        res.status(200).json({
            success: true,
            total: announcements.length,
            announcements
        })

    } catch (error) {

        console.error('Admin announcement fetch error:', error)

        res.status(500).json({
            success: false,
            message: 'Failed to fetch announcement history.'
        })

    }

})


// ==========================================
// ADMIN: DELETE ANNOUNCEMENT
// DELETE /api/notifications/admin/:id
// ==========================================

router.delete('/admin/:id', adminAuth, async (req, res) => {

    try {

        const announcement = await AdminAnnouncement.findById(
            req.params.id
        )

        if (!announcement) {
            return res.status(404).json({
                success: false,
                message: 'Announcement not found.'
            })
        }

        await Notification.deleteMany({
            _id: { $in: announcement.notificationIds }
        })

        await AdminAnnouncement.findByIdAndDelete(req.params.id)

        res.status(200).json({
            success: true,
            message: 'Announcement and associated notifications deleted successfully.'
        })

    } catch (error) {

        console.error('Admin announcement deletion error:', error)

        res.status(500).json({
            success: false,
            message: 'Failed to delete announcement.'
        })

    }

})


// ==========================================
// STUDENT: CREATE NOTIFICATION
// POST /api/notifications
// ==========================================

router.post('/', verifyToken, async (req, res) => {

    try {

        const { title, message, type } = req.body

        if (!title || !message) {
            return res.status(400).json({
                success: false,
                message: 'Title and message are required.'
            })
        }

        const notification = await Notification.create({
            student: req.studentId,
            title,
            message,
            type: type || 'info'
        })

        res.status(201).json({
            success: true,
            message: 'Notification created successfully.',
            notification
        })

    } catch (error) {

        res.status(500).json({
            success: false,
            message: 'Failed to create notification.',
            error: error.message
        })

    }

})


// ==========================================
// STUDENT: GET NOTIFICATIONS
// GET /api/notifications
// ==========================================

router.get('/', verifyToken, async (req, res) => {

    try {

        const notifications = await Notification.find({
            student: req.studentId
        }).sort({ date: -1 })

        res.status(200).json({
            success: true,
            total: notifications.length,
            unread: notifications.filter(n => !n.read).length,
            notifications
        })

    } catch (error) {

        res.status(500).json({
            success: false,
            message: 'Failed to fetch notifications.'
        })

    }

})


// ==========================================
// STUDENT: MARK ONE AS READ
// PATCH /api/notifications/:id/read
// ==========================================

router.patch('/:id/read', verifyToken, async (req, res) => {

    try {

        const notification = await Notification.findOneAndUpdate(
            {
                _id: req.params.id,
                student: req.studentId
            },
            { read: true },
            { new: true }
        )

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: 'Notification not found.'
            })
        }

        res.json({
            success: true,
            notification
        })

    } catch (error) {

        res.status(500).json({
            success: false,
            message: 'Failed to update notification.'
        })

    }

})


// ==========================================
// STUDENT: MARK ALL AS READ
// PATCH /api/notifications/read-all
// ==========================================

router.patch('/read-all', verifyToken, async (req, res) => {

    try {

        await Notification.updateMany(
            {
                student: req.studentId,
                read: false
            },
            { read: true }
        )

        res.json({
            success: true,
            message: 'All notifications marked as read.'
        })

    } catch (error) {

        res.status(500).json({
            success: false,
            message: 'Failed to update notifications.'
        })

    }

})


// ==========================================
// STUDENT: DELETE ONE NOTIFICATION
// DELETE /api/notifications/:id
// ==========================================

router.delete('/:id', verifyToken, async (req, res) => {

    try {

        const notification = await Notification.findOneAndDelete({
            _id: req.params.id,
            student: req.studentId
        })

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: 'Notification not found.'
            })
        }

        res.json({
            success: true,
            message: 'Notification deleted successfully.'
        })

    } catch (error) {

        res.status(500).json({
            success: false,
            message: 'Failed to delete notification.'
        })

    }

})


// ==========================================
// STUDENT: DELETE ALL NOTIFICATIONS
// DELETE /api/notifications
// ==========================================

router.delete('/', verifyToken, async (req, res) => {

    try {

        await Notification.deleteMany({
            student: req.studentId
        })

        res.json({
            success: true,
            message: 'All notifications deleted.'
        })

    } catch (error) {

        res.status(500).json({
            success: false,
            message: 'Failed to delete notifications.'
        })

    }

})


module.exports = router
