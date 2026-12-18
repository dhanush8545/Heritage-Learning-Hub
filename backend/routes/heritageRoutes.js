const express = require('express')
const router = express.Router()
const Heritage = require('../models/Heritage')

const {
  verifyToken,
  verifyAdmin
} = require('../middleware/authMiddleware')

// GET: Anyone can view heritage topics
router.get('/', async (req, res) => {
  try {
    const heritage = await Heritage.find()
    res.json(heritage)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// POST: Only Admin can add topics
router.post('/', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const newHeritage = new Heritage(req.body)
    const savedHeritage = await newHeritage.save()

    res.status(201).json(savedHeritage)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// PUT: Only Admin can update topics
router.put('/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const updatedHeritage = await Heritage.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )

    if (!updatedHeritage) {
      return res.status(404).json({
        message: 'Heritage topic not found'
      })
    }

    res.json(updatedHeritage)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// DELETE: Only Admin can delete topics
router.delete('/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const deletedHeritage = await Heritage.findByIdAndDelete(
      req.params.id
    )

    if (!deletedHeritage) {
      return res.status(404).json({
        message: 'Heritage topic not found'
      })
    }

    res.json({
      message: 'Heritage topic deleted successfully'
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

module.exports = router