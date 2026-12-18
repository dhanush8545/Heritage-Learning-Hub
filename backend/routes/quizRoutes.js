const express = require('express')
const QuizResult = require('../models/QuizResult')
const { verifyToken } = require('../middleware/authMiddleware')

const router = express.Router()

// SAVE A COMPLETED QUIZ RESULT
router.post('/', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({
        message: 'Only students can save quiz results'
      })
    }

    const { score, totalQuestions } = req.body

    if (
      !Number.isInteger(score) ||
      !Number.isInteger(totalQuestions) ||
      totalQuestions < 1 ||
      score < 0 ||
      score > totalQuestions
    ) {
      return res.status(400).json({
        message: 'Please provide a valid quiz score'
      })
    }

    const percentage = Math.round((score / totalQuestions) * 100)

    const result = await QuizResult.create({
      student: req.user._id,
      score,
      totalQuestions,
      percentage
    })

    res.status(201).json({
      message: 'Quiz result saved successfully',
      result
    })
  } catch (error) {
    res.status(500).json({
      message: 'Failed to save quiz result',
      error: error.message
    })
  }
})

// GET THE LOGGED-IN STUDENT'S QUIZ RESULTS
router.get('/my-results', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({
        message: 'Only students can view quiz results'
      })
    }

    const results = await QuizResult.find({
      student: req.user._id
    }).sort({ createdAt: -1 })

    res.status(200).json({
      results
    })
  } catch (error) {
    res.status(500).json({
      message: 'Failed to retrieve quiz results',
      error: error.message
    })
  }
})

// GET STUDENT LEADERBOARD
router.get('/leaderboard', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({
        message: 'Only students can view the leaderboard'
      })
    }

    const results = await QuizResult.find()
      .populate('student', 'name email')

    const studentScores = {}

    results.forEach((result) => {
      if (!result.student) return

      const studentId = result.student._id.toString()

      if (!studentScores[studentId]) {
        studentScores[studentId] = {
          studentId,
          name: result.student.name,
          email: result.student.email,
          totalQuizzes: 0,
          totalPercentage: 0
        }
      }

      studentScores[studentId].totalQuizzes += 1
      studentScores[studentId].totalPercentage += result.percentage
    })

    const leaderboard = Object.values(studentScores)
      .map((student) => ({
        ...student,
        averageScore: Math.round(
          student.totalPercentage / student.totalQuizzes
        )
      }))
      .sort((a, b) => {
        if (b.averageScore !== a.averageScore) {
          return b.averageScore - a.averageScore
        }

        return b.totalQuizzes - a.totalQuizzes
      })
      .slice(0, 10)
      .map((student, index) => ({
        rank: index + 1,
        ...student
      }))

    res.status(200).json({
      message: 'Leaderboard retrieved successfully',
      leaderboard
    })
  } catch (error) {
    res.status(500).json({
      message: 'Failed to retrieve leaderboard',
      error: error.message
    })
  }
})

module.exports = router