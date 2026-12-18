const mongoose = require('mongoose')

const learningProgressSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  heritageTopic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Heritage',
    required: true
  },

  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },

  completed: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
})

module.exports = mongoose.model(
  'LearningProgress',
  learningProgressSchema
)