
const mongoose = require('mongoose')

const applicationSchema = new mongoose.Schema({

    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: true
    },

    jobId: {
        type: String,
        required: true
    },

    company: {
        type: String,
        required: true
    },

    role: {
        type: String,
        required: true
    },

    status: {
        type: String,
        enum: ['Applied', 'Under Review', 'Shortlisted', 'Selected', 'Rejected'],
        default: 'Applied'
    },

    appliedAt: {
        type: Date,
        default: Date.now
    }

})

// Prevent the same student from applying twice to the same job
applicationSchema.index(
    { student: 1, jobId: 1 },
    { unique: true }
)

const Application = mongoose.model(
    'Application',
    applicationSchema
)

module.exports = Application
