
const mongoose = require('mongoose')

const adminAnnouncementSchema = new mongoose.Schema({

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

    recipient: {
        type: String,
        required: true
    },

    recipientCount: {
        type: Number,
        required: true
    },

    notificationIds: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Notification'
    }],

    date: {
        type: Date,
        default: Date.now
    }

})

const AdminAnnouncement = mongoose.model(
    'AdminAnnouncement',
    adminAnnouncementSchema
)

module.exports = AdminAnnouncement
