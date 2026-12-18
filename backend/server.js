const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
require('dotenv').config()

const app = express()

// IMPORT ROUTES
const heritageRoutes = require('./routes/heritageRoutes')
const authRoutes = require('./routes/authRoutes')
const quizRoutes = require('./routes/quizRoutes')
const learningProgressRoutes = require('./routes/learningProgressRoutes')

// MIDDLEWARE
app.use(cors())
app.use(express.json({ limit: '10mb' }))

// API ROUTES
app.use('/api/heritage', heritageRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/quiz', quizRoutes)
app.use('/api/learning-progress', learningProgressRoutes)

// HOME ROUTE
app.get('/', (req, res) => {
  res.send('Heritage Learning Hub Backend is running!')
})

// MONGODB CONNECTION
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB Connected Successfully')
  })
  .catch((error) => {
    console.log('MongoDB Connection Error:', error.message)
  })

// SERVER
const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})