
const mongoose = require('mongoose')

const resumeSchema = new mongoose.Schema({

    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: true,
        unique: true
    },

    fileName: {
        type: String,
        required: true
    },

    filePath: {
        type: String,
        required: true
    },

    fileSize: {
        type: Number,
        required: true
    },

    uploadedAt: {
        type: Date,
        default: Date.now
    }

})

const Resume = mongoose.model('Resume', resumeSchema)

module.exports = Resume
