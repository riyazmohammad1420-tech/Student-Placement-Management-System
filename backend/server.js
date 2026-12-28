
const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
require('dotenv').config()

// Import routes
const studentRoutes = require('./routes/studentRoutes')
const studentProfileRoutes = require('./routes/studentProfileRoutes')
const applicationRoutes = require('./routes/applicationRoutes')
const notificationRoutes = require('./routes/notificationRoutes')
const resumeRoutes = require('./routes/resumeRoutes')
const adminRoutes = require('./routes/adminRoutes')
const jobRoutes = require('./routes/jobRoutes')

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// Test route
app.get('/', (req, res) => {
    res.send('Student Placement Management System Backend is Running!')
})

// Health check API
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Backend is working successfully!'
    })
})

// Student registration and login routes
app.use('/api/students', studentRoutes)

// Student profile routes
app.use('/api/students', studentProfileRoutes)

// Student application routes
app.use('/api/applications', applicationRoutes)

// Student notification routes
app.use('/api/notifications', notificationRoutes)

// Student resume routes
app.use('/api/resumes', resumeRoutes)

// Admin authentication routes
app.use('/api/admin', adminRoutes)

// Job management routes
app.use('/api/jobs', jobRoutes)

// MongoDB connection and server startup
const PORT = process.env.PORT || 5000

mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 10000
})
.then(() => {

    console.log('MongoDB Connected Successfully!')

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`)
    })

})
.catch((error) => {

    console.error('\nMongoDB Connection Failed!')
    console.error('Error Name:', error.name)
    console.error('Error Code:', error.code)
    console.error('Error Message:', error.message)

    if (error.reason && error.reason.servers) {
        error.reason.servers.forEach((server, address) => {
            console.log('\nServer:', address)
            console.log('Server Error:', server.error?.message)
        })
    }

    process.exit(1)

})
