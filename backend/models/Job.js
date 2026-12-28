
const mongoose = require('mongoose')

const jobSchema = new mongoose.Schema({

  company: {
    type: String,
    required: true,
    trim: true
  },

  role: {
    type: String,
    required: true,
    trim: true
  },

  location: {
    type: String,
    required: true,
    trim: true
  },

  salary: {
    type: String,
    required: true,
    trim: true
  },

  minCGPA: {
    type: Number,
    required: true,
    min: 0,
    max: 10
  },

  branches: {
    type: [String],
    required: true
  },

  description: {
    type: String,
    required: true
  },

  skills: {
    type: [String],
    required: true
  },

  createdAt: {
    type: Date,
    default: Date.now
  }

})

const Job = mongoose.model('Job', jobSchema)

module.exports = Job
