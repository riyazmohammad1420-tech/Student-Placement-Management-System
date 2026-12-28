
const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    rollNumber: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        uppercase: true
    },

    branch: {
        type: String,
        required: true
    },

    cgpa: {
        type: Number,
        required: true,
        min: 0,
        max: 10
    },

    phone: {
        type: String,
        default: ''
    },

    resume: {
        type: String,
        default: ''
    },

    role: {
        type: String,
        default: 'student'
    },

    createdAt: {
        type: Date,
        default: Date.now
    }

});

const Student = mongoose.model('Student', studentSchema);

module.exports = Student;
