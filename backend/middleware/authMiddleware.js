const jwt = require('jsonwebtoken')
const User = require('../models/User')

// VERIFY LOGIN
const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Access denied. Please login first.'
      })
    }

    const token = authHeader.split(' ')[1]

    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    const user = await User.findById(decoded.userId).select('-password')

    if (!user) {
      return res.status(401).json({
        message: 'User not found. Please login again.'
      })
    }

    req.user = user

    next()

  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired token. Please login again.'
    })
  }
}

// VERIFY ADMIN ROLE
const verifyAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      message: 'Access denied. Admin permission required.'
    })
  }

  next()
}

module.exports = {
  verifyToken,
  verifyAdmin
}