const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../models/User')

const { verifyToken } = require('../middleware/authMiddleware')

const router = express.Router()

// STUDENT REGISTRATION
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Please fill in all fields'
      })
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters long'
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const existingUser = await User.findOne({
      email: normalizedEmail
    })

    if (existingUser) {
      return res.status(400).json({
        message: 'An account with this email already exists'
      })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const newUser = new User({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: 'student'
    })

    await newUser.save()

    res.status(201).json({
      message: 'Student registration successful'
    })

  } catch (error) {
    res.status(500).json({
      message: 'Registration failed',
      error: error.message
    })
  }
})

// CREATE ADMIN ACCOUNT
router.post('/create-admin', async (req, res) => {
  try {
    const { name, email, password, setupKey } = req.body

    if (
      !process.env.ADMIN_SETUP_KEY ||
      setupKey !== process.env.ADMIN_SETUP_KEY
    ) {
      return res.status(403).json({
        message: 'Invalid admin setup key'
      })
    }

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Please fill in all fields'
      })
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Admin password must be at least 8 characters'
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const existingUser = await User.findOne({
      email: normalizedEmail
    })

    if (existingUser) {
      return res.status(400).json({
        message: 'An account with this email already exists'
      })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const admin = new User({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: 'admin'
    })

    await admin.save()

    res.status(201).json({
      message: 'Admin account created successfully'
    })

  } catch (error) {
    res.status(500).json({
      message: 'Admin creation failed',
      error: error.message
    })
  }
})

// LOGIN (STUDENT AND ADMIN)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        message: 'Please enter your email and password'
      })
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    })

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password'
      })
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    )

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: 'Invalid email or password'
      })
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is missing from .env')
    }

    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '1d'
      }
    )

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    })

  } catch (error) {
    res.status(500).json({
      message: 'Login failed',
      error: error.message
    })
  }
})

// GET LOGGED-IN USER PROFILE
router.get('/me', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password')

    if (!user) {
      return res.status(404).json({
        message: 'User profile not found'
      })
    }

    res.status(200).json({
      message: 'Profile retrieved successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      }
    })

  } catch (error) {
    res.status(500).json({
      message: 'Failed to retrieve profile',
      error: error.message
    })
  }
})

// UPDATE LOGGED-IN USER PROFILE
router.put('/me', verifyToken, async (req, res) => {
  try {
    const { name, email } = req.body

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      !name.trim() ||
      !email.trim()
    ) {
      return res.status(400).json({
        message: 'Valid name and email are required'
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: req.user._id }
    })

    if (existingUser) {
      return res.status(400).json({
        message: 'This email is already registered'
      })
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      {
        name: name.trim(),
        email: normalizedEmail
      },
      {
        new: true,
        runValidators: true
      }
    ).select('-password')

    if (!updatedUser) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    res.status(200).json({
      message: 'Profile updated successfully',
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        createdAt: updatedUser.createdAt
      }
    })

  } catch (error) {
    res.status(500).json({
      message: 'Profile update failed',
      error: error.message
    })
  }
})
// CHANGE STUDENT PASSWORD
router.put('/change-password', verifyToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: 'Please enter your current and new password'
      })
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: 'New password must be at least 6 characters long'
      })
    }

    const user = await User.findById(req.user._id)

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    const isPasswordCorrect = await bcrypt.compare(
      currentPassword,
      user.password
    )

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: 'Current password is incorrect'
      })
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10)

    user.password = hashedPassword

    await user.save()

    res.status(200).json({
      message: 'Password changed successfully'
    })

  } catch (error) {
    res.status(500).json({
      message: 'Password change failed',
      error: error.message
    })
  }
})

module.exports = router