
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Student = require('../models/Student');

const router = express.Router();


// ==========================================
// STUDENT REGISTRATION API
// ==========================================

router.post('/register', async (req, res) => {

    try {

        const {
            name,
            email,
            rollNumber,
            branch,
            cgpa,
            password
        } = req.body;

        // Check required fields
        if (
            !name ||
            !email ||
            !rollNumber ||
            !branch ||
            cgpa === undefined ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please fill in all required fields.'
            });
        }

        // Validate CGPA
        const numericCgpa = Number(cgpa);

        if (
            !Number.isFinite(numericCgpa) ||
            numericCgpa < 0 ||
            numericCgpa > 10
        ) {
            return res.status(400).json({
                success: false,
                message: 'CGPA must be between 0 and 10.'
            });
        }

        // Validate password
        if (typeof password !== 'string' || password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must contain at least 8 characters.'
            });
        }

        // Normalize values
        const normalizedEmail = email.trim().toLowerCase();
        const normalizedRollNumber = rollNumber.trim().toUpperCase();

        // Check existing student
        const existingStudent = await Student.findOne({
            $or: [
                { email: normalizedEmail },
                { rollNumber: normalizedRollNumber }
            ]
        });

        if (existingStudent) {
            return res.status(409).json({
                success: false,
                message: 'Email or Roll Number already registered!'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create student
        const newStudent = await Student.create({
            name: name.trim(),
            email: normalizedEmail,
            rollNumber: normalizedRollNumber,
            branch,
            cgpa: numericCgpa,
            password: hashedPassword
        });

        // Send response
        return res.status(201).json({
            success: true,
            message: 'Registration successful!',
            student: {
                id: newStudent._id,
                name: newStudent.name,
                email: newStudent.email,
                rollNumber: newStudent.rollNumber,
                branch: newStudent.branch,
                cgpa: newStudent.cgpa,
                role: newStudent.role
            }
        });

    } catch (error) {

        console.error('Registration Error:', error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'Email or Roll Number already registered!'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Server error during registration.'
        });
    }

});


// ==========================================
// STUDENT LOGIN API
// ==========================================

router.post('/login', async (req, res) => {

    try {

        const { email, password } = req.body;

        // Check required fields
        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please enter email and password.'
            });
        }

        // Find student using email
        const student = await Student.findOne({
            email: email.trim().toLowerCase()
        });

        // Check whether student exists
        if (!student) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        // Compare entered password with hashed password
        const isPasswordValid = await bcrypt.compare(
            password,
            student.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        // Check JWT configuration
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is missing in environment variables.');
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                id: student._id.toString(),
                email: student.email,
                role: student.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || '1d'
            }
        );

        // Send successful login response
        return res.status(200).json({
            success: true,
            message: 'Login successful!',
            token,
            student: {
                id: student._id,
                name: student.name,
                email: student.email,
                rollNumber: student.rollNumber,
                branch: student.branch,
                cgpa: student.cgpa,
                role: student.role
            }
        });

    } catch (error) {

        console.error('Login Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Server error during login.'
        });

    }

});


// Export router
module.exports = router;
