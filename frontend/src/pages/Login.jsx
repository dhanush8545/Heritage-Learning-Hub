import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Mail, Lock, LogIn } from 'lucide-react'
import './Auth.css'

const API_URL = 'https://heritage-learning-hub-eu21.onrender.com/api/auth'

function Login() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })

  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      setLoading(true)

      const response = await axios.post(
        `${API_URL}/login`,
        formData
      )

      // Save authentication token
      localStorage.setItem('token', response.data.token)

      // Save student details
      localStorage.setItem(
        'user',
        JSON.stringify(response.data.user)
      )

      alert('Login successful! Welcome back.')

      // Redirect to Student Dashboard
      if (response.data.user.role === 'admin') {
  navigate('/admin-dashboard')
} else {
  navigate('/student-dashboard')
}

    } catch (error) {
      alert(
        error.response?.data?.message ||
        'Login failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-icon">
          <LogIn size={35} />
        </div>

        <h1>Welcome Back</h1>

        <p className="auth-subtitle">
          Login to your Heritage Learning Hub account
        </p>

        <form onSubmit={handleSubmit}>

          <label>Email Address</label>

          <div className="input-group">
            <Mail size={18} />

            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <label>Password</label>

          <div className="input-group">
            <Lock size={18} />

            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className="auth-button"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

        </form>

        <p className="auth-footer">
          Don't have an account? <Link to="/register">Register</Link>
        </p>

        <Link to="/" className="auth-home-link">
          Back to Home
        </Link>

      </div>
    </div>
  )
}

export default Login