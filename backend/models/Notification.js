
const mongoose = require('mongoose')

const notificationSchema = new mongoose.Schema({

    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: true
    },

    title: {
        type: String,
        required: true,
        trim: true
    },

    message: {
        type: String,
        required: true,
        trim: true
    },

    type: {
        type: String,
        enum: ['success', 'info', 'warning', 'error'],
        default: 'info'
    },

    read: {
        type: Boolean,
        default: false
    },

    date: {
        type: Date,
        default: Date.now
    }

})

const Notification = mongoose.model(
    'Notification',
    notificationSchema
)

module.exports = Notification
