
const express = require('express')
const jwt = require('jsonwebtoken')
const Student = require('../models/Student')

const router = express.Router()


// ==========================================
// STUDENT JWT AUTHENTICATION MIDDLEWARE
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
// GET LOGGED-IN STUDENT PROFILE
// ==========================================

router.get('/profile', verifyStudentToken, async (req, res) => {

    try {

        const student = await Student.findById(
            req.studentId
        ).select('-password')

        if (!student) {
            return res.status(404).json({
                success: false,
                message: 'Student not found.'
            })
        }

        return res.status(200).json({
            success: true,
            student: {
                id: student._id,
                name: student.name,
                email: student.email,
                rollNumber: student.rollNumber,
                branch: student.branch,
                cgpa: student.cgpa,
                phone: student.phone,
                resume: student.resume,
                role: student.role
            }
        })

    } catch (error) {

        console.error('Get Student Profile Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Server error while fetching profile.'
        })

    }

})


// ==========================================
// UPDATE STUDENT PROFILE
// ==========================================

router.put('/profile', verifyStudentToken, async (req, res) => {

    try {

        const { name, branch, cgpa } = req.body

        if (
            typeof name !== 'string' ||
            typeof branch !== 'string' ||
            cgpa === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide name, branch and CGPA.'
            })
        }

        const normalizedName = name.trim()
        const normalizedBranch = branch.trim().toUpperCase()
        const numericCgpa = Number(cgpa)

        if (!normalizedName || !normalizedBranch) {
            return res.status(400).json({
                success: false,
                message: 'Name and branch cannot be empty.'
            })
        }

        if (
            !Number.isFinite(numericCgpa) ||
            numericCgpa < 0 ||
            numericCgpa > 10
        ) {
            return res.status(400).json({
                success: false,
                message: 'CGPA must be between 0 and 10.'
            })
        }

        const updatedStudent = await Student.findByIdAndUpdate(
            req.studentId,
            {
                name: normalizedName,
                branch: normalizedBranch,
                cgpa: numericCgpa
            },
            {
                new: true,
                runValidators: true
            }
        ).select('-password')

        if (!updatedStudent) {
            return res.status(404).json({
                success: false,
                message: 'Student not found.'
            })
        }

        return res.status(200).json({
            success: true,
            message: 'Profile updated successfully!',
            student: {
                id: updatedStudent._id,
                name: updatedStudent.name,
                email: updatedStudent.email,
                rollNumber: updatedStudent.rollNumber,
                branch: updatedStudent.branch,
                cgpa: updatedStudent.cgpa,
                role: updatedStudent.role
            }
        })

    } catch (error) {

        console.error('Profile Update Error:', error)

        return res.status(500).json({
            success: false,
            message: 'Server error while updating profile.'
        })

    }

})


module.exports = router
