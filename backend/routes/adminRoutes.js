
const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const mongoose = require('mongoose')
const fs = require('fs')

const Admin = require('../models/Admin')
const Student = require('../models/Student')
const Application = require('../models/Application')
const Resume = require('../models/Resume')
const Notification = require('../models/Notification')
const Job = require('../models/Job')

const adminAuth = require('../middleware/adminAuth')

const router = express.Router()


// ==========================================
// ADMIN LOGIN API
// ==========================================

router.post('/login', async (req, res) => {

    try {

        const { email, password } = req.body

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please enter email and password.'
            })
        }

        const admin = await Admin.findOne({
            email: email.trim().toLowerCase()
        })

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: 'Invalid Admin Email or Password!'
            })
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            admin.password
        )

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid Admin Email or Password!'
            })
        }

        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is missing.')
        }

        const token = jwt.sign(
            {
                id: admin._id.toString(),
                email: admin.email,
                role: 'admin'
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || '1d'
            }
        )

        return res.status(200).json({
            success: true,
            message: 'Admin login successful!',
            token,
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role
            }
        })

    } catch (error) {

        console.error('Admin Login Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Server error during admin login.'
        })

    }

})


// ==========================================
// FETCH ALL STUDENTS API
// ==========================================

router.get('/students', adminAuth, async (req, res) => {

    try {

        const students = await Student.find()
            .select('-password')
            .sort({ createdAt: -1 })

        return res.status(200).json({
            success: true,
            count: students.length,
            students
        })

    } catch (error) {

        console.error('Fetch Students Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch students.'
        })

    }

})


// ==========================================
// DELETE STUDENT API
// ==========================================

router.delete('/students/:id', adminAuth, async (req, res) => {

    try {

        const { id } = req.params

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid student ID.'
            })
        }

        const student = await Student.findById(id)

        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found.'
            })
        }

        await Application.deleteMany({
            student: id
        })

        await Notification.deleteMany({
            student: id
        })

        const resume = await Resume.findOne({
            student: id
        })

        if (resume) {

            if (fs.existsSync(resume.filePath)) {
                fs.unlinkSync(resume.filePath)
            }

            await Resume.deleteOne({
                student: id
            })

        }

        await Student.findByIdAndDelete(id)

        return res.status(200).json({
            success: true,
            message: 'Student and associated records deleted successfully.'
        })

    } catch (error) {

        console.error('Delete Student Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to delete student.'
        })

    }

})


// ==========================================
// PLACEMENT STATISTICS API
// GET /api/admin/statistics
// ==========================================

router.get('/statistics', adminAuth, async (req, res) => {

    try {

        // Fetch main counts
        const [
            totalStudents,
            totalJobs,
            totalApplications,
            shortlisted,
            rejected,
            selected,
            pending,
            companyApplications,
            branchApplications
        ] = await Promise.all([

            Student.countDocuments(),

            Job.countDocuments(),

            Application.countDocuments(),

            Application.countDocuments({
                status: 'Shortlisted'
            }),

            Application.countDocuments({
                status: 'Rejected'
            }),

            Application.countDocuments({
                status: 'Selected'
            }),

            Application.countDocuments({
                status: {
                    $in: ['Applied', 'Under Review']
                }
            }),

            // Company-wise statistics
            Application.aggregate([
                {
                    $group: {
                        _id: '$company',
                        total: { $sum: 1 },
                        shortlisted: {
                            $sum: {
                                $cond: [
                                    { $eq: ['$status', 'Shortlisted'] },
                                    1,
                                    0
                                ]
                            }
                        },
                        rejected: {
                            $sum: {
                                $cond: [
                                    { $eq: ['$status', 'Rejected'] },
                                    1,
                                    0
                                ]
                            }
                        },
                        selected: {
                            $sum: {
                                $cond: [
                                    { $eq: ['$status', 'Selected'] },
                                    1,
                                    0
                                ]
                            }
                        }
                    }
                },
                {
                    $sort: { total: -1 }
                }
            ]),

            // Branch-wise statistics
            Application.aggregate([
                {
                    $lookup: {
                        from: 'students',
                        localField: 'student',
                        foreignField: '_id',
                        as: 'studentDetails'
                    }
                },
                {
                    $unwind: '$studentDetails'
                },
                {
                    $group: {
                        _id: '$studentDetails.branch',
                        applications: { $sum: 1 },
                        shortlisted: {
                            $sum: {
                                $cond: [
                                    { $eq: ['$status', 'Shortlisted'] },
                                    1,
                                    0
                                ]
                            }
                        },
                        selected: {
                            $sum: {
                                $cond: [
                                    { $eq: ['$status', 'Selected'] },
                                    1,
                                    0
                                ]
                            }
                        },
                        studentIds: {
                            $addToSet: '$student'
                        }
                    }
                },
                {
                    $project: {
                        _id: 0,
                        branch: '$_id',
                        applications: 1,
                        shortlisted: 1,
                        selected: 1,
                        students: {
                            $size: '$studentIds'
                        }
                    }
                },
                {
                    $sort: { applications: -1 }
                }
            ])

        ])

        // Calculate rates
        const shortlistRate = totalApplications > 0
            ? Number(
                ((shortlisted / totalApplications) * 100).toFixed(1)
            )
            : 0

        const selectionRate = totalApplications > 0
            ? Number(
                ((selected / totalApplications) * 100).toFixed(1)
            )
            : 0

        return res.status(200).json({

            success: true,

            statistics: {

                totalStudents,
                totalJobs,
                totalApplications,

                shortlisted,
                rejected,
                selected,
                pending,

                shortlistRate,
                selectionRate,

                companyStats: companyApplications.map(company => ({
                    company: company._id || 'Unknown',
                    total: company.total,
                    shortlisted: company.shortlisted,
                    rejected: company.rejected,
                    selected: company.selected
                })),

                branchStats: branchApplications

            }

        })

    } catch (error) {

        console.error('Placement Statistics Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch placement statistics.',
            error: error.message
        })

    }

})


module.exports = router
