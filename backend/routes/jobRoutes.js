
const express = require('express')
const mongoose = require('mongoose')

const Job = require('../models/Job')
const adminAuth = require('../middleware/adminAuth')

const router = express.Router()

// GET all jobs
router.get('/', async (req, res) => {
  try {

    const jobs = await Job.find().sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      count: jobs.length,
      jobs
    })

  } catch (error) {

    console.error('Fetch Jobs Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch jobs.'
    })

  }
})

// ADD new job
router.post('/', adminAuth, async (req, res) => {
  try {

    const {
      company,
      role,
      location,
      salary,
      minCGPA,
      branches,
      description,
      skills
    } = req.body

    const newJob = await Job.create({
      company,
      role,
      location,
      salary,
      minCGPA,
      branches,
      description,
      skills
    })

    return res.status(201).json({
      success: true,
      message: 'Job added successfully.',
      job: newJob
    })

  } catch (error) {

    console.error('Add Job Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to add job.'
    })

  }
})

// UPDATE job
router.put('/:id', adminAuth, async (req, res) => {
  try {

    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid job ID.'
      })
    }

    const updatedJob = await Job.findByIdAndUpdate(
      id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    )

    if (!updatedJob) {
      return res.status(404).json({
        success: false,
        message: 'Job not found.'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Job updated successfully.',
      job: updatedJob
    })

  } catch (error) {

    console.error('Update Job Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to update job.'
    })

  }
})

// DELETE job
router.delete('/:id', adminAuth, async (req, res) => {
  try {

    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid job ID.'
      })
    }

    const deletedJob = await Job.findByIdAndDelete(id)

    if (!deletedJob) {
      return res.status(404).json({
        success: false,
        message: 'Job not found.'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Job deleted successfully.'
    })

  } catch (error) {

    console.error('Delete Job Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to delete job.'
    })

  }
})

module.exports = router
