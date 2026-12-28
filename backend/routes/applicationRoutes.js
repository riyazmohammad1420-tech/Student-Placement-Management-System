
const express = require('express')
const jwt = require('jsonwebtoken')

const Student = require('../models/Student')
const Application = require('../models/Application')
const Notification = require('../models/Notification')
const adminAuth = require('../middleware/adminAuth')

const router = express.Router()


// ==========================================
// STUDENT JWT AUTHENTICATION
// ==========================================

function verifyStudentToken(req, res, next) {

    try {

        const authHeader = req.headers.authorization

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required.'
            })
        }

        const token = authHeader.split(' ')[1]

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        )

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
// STUDENT: APPLY FOR A JOB
// ==========================================

router.post('/apply', verifyStudentToken, async (req, res) => {

    try {

        const { jobId, company, role } = req.body

        if (
            jobId === undefined ||
            !company?.trim() ||
            !role?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Job information is incomplete.'
            })
        }

        const student = await Student.findById(req.studentId)

        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found.'
            })
        }

        const existingApplication = await Application.findOne({
            student: student._id,
            jobId: String(jobId)
        })

        if (existingApplication) {
            return res.status(409).json({
                success: false,
                message: 'You have already applied for this job.'
            })
        }

        const application = await Application.create({

            student: student._id,
            jobId: String(jobId),
            company: company.trim(),
            role: role.trim(),
            status: 'Applied'

        })

        return res.status(201).json({

            success: true,
            message: 'Job application submitted successfully!',

            application: {
                id: application._id,
                jobId: application.jobId,
                company: application.company,
                role: application.role,
                status: application.status,
                appliedAt: application.appliedAt
            }

        })

    } catch (error) {

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'You have already applied for this job.'
            })
        }

        console.error('Application Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Server error while submitting application.'
        })

    }

})


// ==========================================
// STUDENT: GET MY APPLICATIONS
// ==========================================

router.get('/my-applications', verifyStudentToken, async (req, res) => {

    try {

        const applications = await Application.find({
            student: req.studentId
        }).sort({ appliedAt: -1 })

        return res.status(200).json({

            success: true,

            totalApplications: applications.length,

            applications: applications.map(application => ({

                id: application._id,
                jobId: application.jobId,
                company: application.company,
                role: application.role,
                status: application.status,
                appliedAt: application.appliedAt

            }))

        })

    } catch (error) {

        console.error('Fetch Applications Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Server error while fetching applications.'
        })

    }

})


// ==========================================
// ADMIN: GET ALL STUDENT APPLICATIONS
// ==========================================

router.get('/admin/all', adminAuth, async (req, res) => {

    try {

        const applications = await Application.find()
            .populate(
                'student',
                'name email branch cgpa rollNumber'
            )
            .sort({ appliedAt: -1 })

        const formattedApplications = applications.map(application => ({

            _id: application._id,
            jobId: application.jobId,
            company: application.company,
            role: application.role,
            status: application.status,
            appliedAt: application.appliedAt,

            studentName: application.student?.name || 'Unknown Student',
            studentEmail: application.student?.email || '',
            branch: application.student?.branch || '',
            cgpa: application.student?.cgpa ?? '',
            rollNumber: application.student?.rollNumber || ''

        }))

        return res.status(200).json({

            success: true,
            totalApplications: formattedApplications.length,
            applications: formattedApplications

        })

    } catch (error) {

        console.error('Admin Fetch Applications Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch student applications.'
        })

    }

})


// ==========================================
// ADMIN: UPDATE APPLICATION STATUS
// ==========================================

router.patch('/admin/:id/status', adminAuth, async (req, res) => {

    try {

        const { status } = req.body

        const allowedStatuses = [
            'Applied',
            'Under Review',
            'Shortlisted',
            'Selected',
            'Rejected'
        ]

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid application status.'
            })
        }

        const application = await Application.findById(req.params.id)
            .populate(
                'student',
                'name email branch cgpa rollNumber'
            )

        if (!application) {
            return res.status(404).json({
                success: false,
                message: 'Application not found.'
            })
        }

        if (!application.student) {
            return res.status(404).json({
                success: false,
                message: 'Associated student not found.'
            })
        }

        if (application.status === status) {
            return res.status(200).json({
                success: true,
                message: 'Application already has this status.',
                application
            })
        }

        // Save the new application status
        application.status = status
        await application.save()

        // Prepare notification
        let title = 'Application Status Updated'
        let message = ''

        switch (status) {

            case 'Shortlisted':
                title = 'Congratulations! You are Shortlisted'
                message = `Your application for ${application.role} at ${application.company} has been shortlisted.`
                break

            case 'Selected':
                title = 'Congratulations! You are Selected'
                message = `You have been selected for ${application.role} at ${application.company}. Congratulations!`
                break

            case 'Rejected':
                title = 'Application Status Update'
                message = `Your application for ${application.role} at ${application.company} has been rejected.`
                break

            case 'Under Review':
                title = 'Application Under Review'
                message = `Your application for ${application.role} at ${application.company} is now under review.`
                break

            case 'Applied':
                title = 'Application Status Reset'
                message = `Your application for ${application.role} at ${application.company} has been reset to Applied.`
                break

        }

        // Create notification in MongoDB
        let notificationSent = true

        try {

            await Notification.create({

                student: application.student._id,
                title,
                message,
                type: status === 'Selected' || status === 'Shortlisted'
                    ? 'success'
                    : 'info'

            })

        } catch (notificationError) {

            notificationSent = false

            console.error(
                'Application notification error:',
                notificationError
            )

        }

        return res.status(200).json({

            success: true,

            message: notificationSent
                ? 'Application status updated and student notified.'
                : 'Application status updated, but notification could not be created.',

            notificationSent,

            application: {

                _id: application._id,
                jobId: application.jobId,
                company: application.company,
                role: application.role,
                status: application.status,
                appliedAt: application.appliedAt,

                studentName: application.student.name,
                studentEmail: application.student.email,
                branch: application.student.branch,
                cgpa: application.student.cgpa,
                rollNumber: application.student.rollNumber

            }

        })

    } catch (error) {

        console.error('Update Application Status Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to update application status.'
        })

    }

})


module.exports = router
