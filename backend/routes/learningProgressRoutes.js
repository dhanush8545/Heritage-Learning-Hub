const express = require('express')
const LearningProgress = require('../models/LearningProgress')
const Heritage = require('../models/Heritage')
const { verifyToken } = require('../middleware/authMiddleware')

const router = express.Router()

// SAVE OR UPDATE STUDENT LEARNING PROGRESS
router.post('/', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({
        message: 'Only students can update learning progress'
      })
    }

    const { heritageTopic, progress } = req.body

    if (
      !heritageTopic ||
      !Number.isFinite(progress) ||
      progress < 0 ||
      progress > 100
    ) {
      return res.status(400).json({
        message: 'Please provide valid learning progress'
      })
    }

    const topicExists = await Heritage.findById(heritageTopic)

    if (!topicExists) {
      return res.status(404).json({
        message: 'Heritage topic not found'
      })
    }

    const updatedProgress = await LearningProgress.findOneAndUpdate(
      {
        student: req.user._id,
        heritageTopic
      },
      {
        progress,
        completed: progress === 100
      },
      {
        new: true,
        upsert: true,
        runValidators: true
      }
    )

    res.status(200).json({
      message: 'Learning progress saved successfully',
      result: updatedProgress
    })

  } catch (error) {
    res.status(500).json({
      message: 'Failed to save learning progress',
      error: error.message
    })
  }
})

// GET LOGGED-IN STUDENT'S LEARNING PROGRESS
router.get('/my-progress', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({
        message: 'Only students can view learning progress'
      })
    }

    const results = await LearningProgress.find({
      student: req.user._id
    })
      .populate('heritageTopic')
      .sort({ updatedAt: -1 })

    res.status(200).json({
      results
    })

  } catch (error) {
    res.status(500).json({
      message: 'Failed to retrieve learning progress',
      error: error.message
    })
  }
})

module.exports = router