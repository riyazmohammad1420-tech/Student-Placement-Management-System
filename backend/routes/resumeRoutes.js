
const express = require('express')
const jwt = require('jsonwebtoken')
const fs = require('fs')
const path = require('path')

const Resume = require('../models/Resume')
const upload = require('../middleware/upload')
const adminAuth = require('../middleware/adminAuth')

const router = express.Router()


// ==========================================
// STUDENT AUTHENTICATION MIDDLEWARE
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
// RESUME FILE PATH
// ==========================================

function getResumePath(fileName) {

    return path.join(
        __dirname,
        '..',
        'uploads',
        'resumes',
        path.basename(fileName)
    )
}


// ==========================================
// ADMIN: GET ALL STUDENT RESUMES
// ==========================================

router.get('/admin/all', adminAuth, async (req, res) => {

    try {

        const resumes = await Resume.find()
            .populate(
                'student',
                'name email branch rollNumber cgpa'
            )
            .sort({ uploadedAt: -1 })

        const resumeList = resumes
            .filter(item => item.student)
            .map(item => {

                const filePath = getResumePath(item.filePath)

                return {
                    _id: item._id,
                    studentId: item.student._id,
                    studentName: item.student.name,
                    email: item.student.email,
                    branch: item.student.branch,
                    rollNumber: item.student.rollNumber,
                    cgpa: item.student.cgpa,
                    fileName: item.fileName,
                    fileSize: item.fileSize,
                    uploadedAt: item.uploadedAt,
                    available: fs.existsSync(filePath)
                }

            })

        res.status(200).json({
            success: true,
            totalResumes: resumeList.length,
            resumes: resumeList
        })

    } catch (error) {

        res.status(500).json({
            success: false,
            message: 'Failed to fetch student resumes.',
            error: error.message
        })

    }

})


// ==========================================
// ADMIN: PREVIEW RESUME
// ==========================================

router.get('/admin/:id/preview', adminAuth, async (req, res) => {

    try {

        const resume = await Resume.findById(req.params.id)

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: 'Resume not found.'
            })
        }

        const filePath = getResumePath(resume.filePath)

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                success: false,
                message: 'Resume file not found on server.'
            })
        }

        res.setHeader('Content-Type', 'application/pdf')
        res.setHeader(
            'Content-Disposition',
            'inline; filename="' +
            path.basename(resume.fileName).replace(/["\r\n]/g, '') +
            '"'
        )

        res.sendFile(filePath)

    } catch (error) {

        res.status(500).json({
            success: false,
            message: 'Failed to preview resume.'
        })

    }

})


// ==========================================
// ADMIN: DOWNLOAD RESUME
// ==========================================

router.get('/admin/:id/download', adminAuth, async (req, res) => {

    try {

        const resume = await Resume.findById(req.params.id)

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: 'Resume not found.'
            })
        }

        const filePath = getResumePath(resume.filePath)

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                success: false,
                message: 'Resume file not found on server.'
            })
        }

        res.download(filePath, resume.fileName)

    } catch (error) {

        res.status(500).json({
            success: false,
            message: 'Failed to download resume.'
        })

    }

})


// ==========================================
// STUDENT: UPLOAD OR REPLACE RESUME
// ==========================================

router.post(
    '/upload',
    verifyToken,
    upload.single('resume'),
    async (req, res) => {

        try {

            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: 'Please select a PDF resume.'
                })
            }

            // Validate actual PDF signature
            const fileBuffer = fs.readFileSync(req.file.path)

            const signature = fileBuffer
                .subarray(0, 5)
                .toString()

            if (signature !== '%PDF-') {

                fs.unlinkSync(req.file.path)

                return res.status(400).json({
                    success: false,
                    message: 'Invalid PDF file.'
                })
            }

            // Find existing resume
            const existingResume = await Resume.findOne({
                student: req.studentId
            })

            // Save or replace resume in MongoDB
            const resume = await Resume.findOneAndUpdate(
                { student: req.studentId },
                {
                    student: req.studentId,
                    fileName: req.file.originalname,
                    filePath: req.file.filename,
                    fileSize: req.file.size,
                    uploadedAt: new Date()
                },
                {
                    new: true,
                    upsert: true,
                    runValidators: true
                }
            )

            // Delete previous file after successful database update
            if (
                existingResume &&
                existingResume.filePath !== req.file.filename
            ) {

                const oldFilePath = getResumePath(
                    existingResume.filePath
                )

                if (fs.existsSync(oldFilePath)) {
                    fs.unlinkSync(oldFilePath)
                }

            }

            res.status(200).json({
                success: true,
                message: 'Resume uploaded successfully.',
                resume
            })

        } catch (error) {

            // Remove newly uploaded file if database operation fails
            if (req.file && fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path)
            }

            res.status(500).json({
                success: false,
                message: 'Failed to upload resume.',
                error: error.message
            })

        }

    }
)


// ==========================================
// STUDENT: GET OWN RESUME
// ==========================================

router.get('/', verifyToken, async (req, res) => {

    try {

        const resume = await Resume.findOne({
            student: req.studentId
        })

        res.status(200).json({
            success: true,
            resume
        })

    } catch (error) {

        res.status(500).json({
            success: false,
            message: 'Failed to fetch resume.'
        })

    }

})


// ==========================================
// STUDENT: DOWNLOAD OWN RESUME
// ==========================================

router.get('/download', verifyToken, async (req, res) => {

    try {

        const resume = await Resume.findOne({
            student: req.studentId
        })

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: 'Resume not found.'
            })
        }

        const filePath = getResumePath(resume.filePath)

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                success: false,
                message: 'Resume file not found on server.'
            })
        }

        res.download(filePath, resume.fileName)

    } catch (error) {

        res.status(500).json({
            success: false,
            message: 'Failed to download resume.'
        })

    }

})


// ==========================================
// STUDENT: DELETE OWN RESUME
// ==========================================

router.delete('/', verifyToken, async (req, res) => {

    try {

        const resume = await Resume.findOneAndDelete({
            student: req.studentId
        })

        if (!resume) {
            return res.status(404).json({
                success: false,
                message: 'Resume not found.'
            })
        }

        const filePath = getResumePath(resume.filePath)

        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath)
        }

        res.status(200).json({
            success: true,
            message: 'Resume deleted successfully.'
        })

    } catch (error) {

        res.status(500).json({
            success: false,
            message: 'Failed to delete resume.'
        })

    }

})


module.exports = router
