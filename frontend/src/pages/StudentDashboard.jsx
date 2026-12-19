import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { jsPDF } from 'jspdf'

import {
  BookOpen,
  Trophy,
  Clock,
  TrendingUp,
  Landmark,
  Palette,
  Music,
  ArrowRight,
  LogOut,
  User,
  Mail,
  ShieldCheck,
  Edit,
  Save,
  X,
  Lock,
  KeyRound,
  Calendar,
  Award,
  CheckCircle
} from 'lucide-react'

import './StudentDashboard.css'

const API_URL = 'https://heritage-learning-hub-eu21.onrender.com/api'

function StudentDashboard() {
  const navigate = useNavigate()

  const [profile, setProfile] = useState(null)
  const [profileLoading, setProfileLoading] = useState(true)

  const [isEditing, setIsEditing] = useState(false)

  const [editData, setEditData] = useState({
    name: '',
    email: ''
  })

  const [saving, setSaving] = useState(false)

  const [showPasswordForm, setShowPasswordForm] = useState(false)

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const [passwordSaving, setPasswordSaving] = useState(false)

  const [quizResults, setQuizResults] = useState([])
  const [quizResultsLoading, setQuizResultsLoading] = useState(true)

  const [learningProgress, setLearningProgress] = useState([])
  const [progressLoading, setProgressLoading] = useState(true)

  // LEADERBOARD
  const [leaderboard, setLeaderboard] = useState([])
  const [leaderboardLoading, setLeaderboardLoading] = useState(true)

  // GET AUTH TOKEN
  const getToken = () => localStorage.getItem('token')

  // HANDLE EXPIRED SESSION
  const handleSessionExpired = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login', { replace: true })
  }

  // AXIOS CONFIG
  const getConfig = () => ({
    headers: {
      Authorization: `Bearer ${getToken()}`
    }
  })

  // FETCH STUDENT PROFILE
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = getToken()

        if (!token) {
          navigate('/login', { replace: true })
          return
        }

        const response = await axios.get(
          `${API_URL}/auth/me`,
          getConfig()
        )

        const user = response.data.user

        setProfile(user)

        setEditData({
          name: user.name || '',
          email: user.email || ''
        })

        localStorage.setItem('user', JSON.stringify(user))

      } catch (error) {
        console.error('Profile loading failed:', error)

        if (error.response?.status === 401) {
          handleSessionExpired()
        }
      } finally {
        setProfileLoading(false)
      }
    }

    fetchProfile()
  }, [navigate])

  // FETCH QUIZ RESULTS
  useEffect(() => {
    const fetchQuizResults = async () => {
      try {
        const token = getToken()

        if (!token) {
          navigate('/login', { replace: true })
          return
        }

        const response = await axios.get(
          `${API_URL}/quiz/my-results`,
          getConfig()
        )

        setQuizResults(
          Array.isArray(response.data.results)
            ? response.data.results
            : []
        )

      } catch (error) {
        console.error('Quiz results loading failed:', error)

        if (error.response?.status === 401) {
          handleSessionExpired()
        }
      } finally {
        setQuizResultsLoading(false)
      }
    }

    fetchQuizResults()
  }, [navigate])

  // FETCH LEARNING PROGRESS
  useEffect(() => {
    const fetchLearningProgress = async () => {
      try {
        const token = getToken()

        if (!token) {
          navigate('/login', { replace: true })
          return
        }

        const response = await axios.get(
          `${API_URL}/learning-progress/my-progress`,
          getConfig()
        )

        setLearningProgress(
          Array.isArray(response.data.results)
            ? response.data.results
            : []
        )

      } catch (error) {
        console.error('Learning progress loading failed:', error)

        if (error.response?.status === 401) {
          handleSessionExpired()
        }
      } finally {
        setProgressLoading(false)
      }
    }

    fetchLearningProgress()
  }, [navigate])

  // FETCH STUDENT LEADERBOARD
  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const token = getToken()

        if (!token) {
          navigate('/login', { replace: true })
          return
        }

        const response = await axios.get(
          `${API_URL}/quiz/leaderboard`,
          getConfig()
        )

        setLeaderboard(
          Array.isArray(response.data.leaderboard)
            ? response.data.leaderboard
            : []
        )

      } catch (error) {
        console.error('Leaderboard loading failed:', error)

        if (error.response?.status === 401) {
          handleSessionExpired()
        }
      } finally {
        setLeaderboardLoading(false)
      }
    }

    fetchLeaderboard()
  }, [navigate])

  // STUDENT INFORMATION
  let savedUser = {}

  try {
    savedUser = JSON.parse(localStorage.getItem('user')) || {}
  } catch {
    savedUser = {}
  }

  const studentName =
    profile?.name || savedUser.name || 'Student'

  const studentEmail =
    profile?.email || savedUser.email || 'Email not available'

  const studentRole =
    profile?.role || savedUser.role || 'student'

  // AVERAGE QUIZ SCORE
  const averageQuizScore = quizResults.length > 0
    ? Math.round(
        quizResults.reduce(
          (total, result) =>
            total + Number(result.percentage || 0),
          0
        ) / quizResults.length
      )
    : 0

  // COMPLETED MODULES
  const completedModules = learningProgress.filter(
    (item) => item.completed || Number(item.progress) === 100
  ).length

  // OVERALL LEARNING PROGRESS
  const overallProgress = learningProgress.length > 0
    ? Math.round(
        learningProgress.reduce(
          (total, item) =>
            total + Number(item.progress || 0),
          0
        ) / learningProgress.length
      )
    : 0

  // MODULE ICON
  const getModuleIcon = (category) => {
    const value = String(category || '').toLowerCase()

    if (value.includes('art') || value.includes('craft')) {
      return Palette
    }

    if (value.includes('music') || value.includes('dance')) {
      return Music
    }

    return Landmark
  }

  // QUIZ TOPIC NAME
  const getQuizTopic = (result) => {
    return (
      result.topicName ||
      result.quizTopic ||
      result.heritageTopic?.name ||
      result.heritageTopic?.topicName ||
      result.topic?.name ||
      result.topic ||
      'Heritage Quiz'
    )
  }

  // QUIZ DATE
  const getQuizDate = (result) => {
    const date = result.createdAt || result.completedAt || result.date

    if (!date) {
      return 'Date not available'
    }

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Date not available'
    }

    return parsedDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  // QUIZ PERFORMANCE
  const getQuizPerformance = (percentage) => {
    const score = Number(percentage || 0)

    if (score >= 80) return 'Excellent'
    if (score >= 60) return 'Good'
    if (score >= 40) return 'Average'

    return 'Needs Improvement'
  }

  // LEADERBOARD RANK ICON
  const getRankIcon = (rank) => {
    if (rank === 1) return '🥇'
    if (rank === 2) return '🥈'
    if (rank === 3) return '🥉'

    return `#${rank}`
  }

  // GENERATE PDF CERTIFICATE
  const generateCertificate = (topicName, completedAt) => {
    try {
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      })

      const completionDate = completedAt
        ? new Date(completedAt)
        : new Date()

      const formattedDate = (
        Number.isNaN(completionDate.getTime())
          ? new Date()
          : completionDate
      ).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })

      // OUTER BORDER
      doc.setDrawColor(180, 140, 50)
      doc.setLineWidth(2)
      doc.rect(10, 10, 277, 190)

      // INNER BORDER
      doc.setLineWidth(0.5)
      doc.rect(15, 15, 267, 180)

      // HEADING
      doc.setTextColor(120, 80, 20)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(27)

      doc.text(
        'CERTIFICATE OF ACHIEVEMENT',
        148.5,
        48,
        { align: 'center' }
      )

      // PLATFORM NAME
      doc.setTextColor(80, 80, 80)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(16)

      doc.text(
        'HERITAGE LEARNING HUB',
        148.5,
        62,
        { align: 'center' }
      )

      // PRESENTATION TEXT
      doc.setFontSize(14)

      doc.text(
        'This certificate is proudly presented to',
        148.5,
        85,
        { align: 'center' }
      )

      // STUDENT NAME
      doc.setTextColor(30, 70, 120)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(27)

      doc.text(
        studentName,
        148.5,
        105,
        {
          align: 'center',
          maxWidth: 240
        }
      )

      // COMPLETION TEXT
      doc.setTextColor(70, 70, 70)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(14)

      doc.text(
        'For successfully completing the heritage learning module',
        148.5,
        122,
        {
          align: 'center',
          maxWidth: 240
        }
      )

      // TOPIC NAME
      doc.setTextColor(120, 80, 20)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(21)

      doc.text(
        topicName,
        148.5,
        140,
        {
          align: 'center',
          maxWidth: 240
        }
      )

      // COMPLETION DATE
      doc.setTextColor(70, 70, 70)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(12)

      doc.text(
        `Completion Date: ${formattedDate}`,
        148.5,
        160,
        { align: 'center' }
      )

      // SIGNATURE
      doc.setFont('helvetica', 'bold')

      doc.text(
        'Heritage Learning Hub',
        148.5,
        179,
        { align: 'center' }
      )

      // DOWNLOAD PDF
      const safeTopicName = topicName.replace(
        /[^a-z0-9]/gi,
        '-'
      )

      doc.save(
        `Heritage-Certificate-${safeTopicName}.pdf`
      )

    } catch (error) {
      console.error('Certificate generation failed:', error)
      alert('Unable to generate certificate. Please try again.')
    }
  }

  // LATEST FIVE QUIZ RESULTS
  const recentQuizResults = [...quizResults]
    .sort((a, b) => {
      return (
        new Date(b.createdAt || b.completedAt || b.date || 0) -
        new Date(a.createdAt || a.completedAt || a.date || 0)
      )
    })
    .slice(0, 5)

  // LEARNING ACHIEVEMENTS
  const achievements = [
    {
      id: 1,
      title: 'First Quiz',
      description: 'Complete your first heritage quiz.',
      icon: '🏆',
      unlocked: quizResults.length > 0
    },
    {
      id: 2,
      title: 'Quiz Master',
      description: 'Score 80% or above in a quiz.',
      icon: '⭐',
      unlocked: quizResults.some(
        (result) => Number(result.percentage || 0) >= 80
      )
    },
    {
      id: 3,
      title: 'Heritage Explorer',
      description: 'Start learning 3 heritage topics.',
      icon: '📚',
      unlocked: learningProgress.length >= 3
    },
    {
      id: 4,
      title: 'Heritage Champion',
      description: 'Complete 3 learning modules.',
      icon: '🎓',
      unlocked: completedModules >= 3
    },
    {
      id: 5,
      title: 'Perfect Score',
      description: 'Score 100% in a quiz.',
      icon: '💯',
      unlocked: quizResults.some(
        (result) => Number(result.percentage || 0) === 100
      )
    }
  ]

  const unlockedAchievements = achievements.filter(
    (achievement) => achievement.unlocked
  ).length

  // HANDLE PROFILE INPUT
  const handleEditChange = (event) => {
    setEditData({
      ...editData,
      [event.target.name]: event.target.value
    })
  }

  // SAVE PROFILE
  const handleSaveProfile = async (event) => {
    event.preventDefault()

    if (!editData.name.trim() || !editData.email.trim()) {
      alert('Please enter your name and email.')
      return
    }

    try {
      setSaving(true)

      const response = await axios.put(
        `${API_URL}/auth/me`,
        {
          name: editData.name.trim(),
          email: editData.email.trim()
        },
        getConfig()
      )

      setProfile(response.data.user)

      localStorage.setItem(
        'user',
        JSON.stringify(response.data.user)
      )

      setIsEditing(false)

      alert('Profile updated successfully!')

    } catch (error) {
      console.error('Profile update failed:', error)

      if (error.response?.status === 401) {
        handleSessionExpired()
        return
      }

      alert(
        error.response?.data?.message ||
        'Unable to update profile. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  // CANCEL PROFILE EDITING
  const handleCancelEdit = () => {
    setEditData({
      name: profile?.name || '',
      email: profile?.email || ''
    })

    setIsEditing(false)
  }

  // HANDLE PASSWORD INPUT
  const handlePasswordChange = (event) => {
    setPasswordData({
      ...passwordData,
      [event.target.name]: event.target.value
    })
  }

  // CHANGE PASSWORD
  const handleChangePassword = async (event) => {
    event.preventDefault()

    const {
      currentPassword,
      newPassword,
      confirmPassword
    } = passwordData

    if (!currentPassword || !newPassword || !confirmPassword) {
      alert('Please fill in all password fields.')
      return
    }

    if (newPassword.length < 6) {
      alert('New password must be at least 6 characters long.')
      return
    }

    if (newPassword !== confirmPassword) {
      alert('New password and confirm password do not match.')
      return
    }

    if (currentPassword === newPassword) {
      alert('New password must be different from your current password.')
      return
    }

    try {
      setPasswordSaving(true)

      const response = await axios.put(
        `${API_URL}/auth/change-password`,
        {
          currentPassword,
          newPassword
        },
        getConfig()
      )

      alert(response.data.message || 'Password changed successfully!')

      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      })

      setShowPasswordForm(false)

    } catch (error) {
      console.error('Password change failed:', error)

      if (error.response?.status === 401) {
        handleSessionExpired()
        return
      }

      alert(
        error.response?.data?.message ||
        'Unable to change password. Please try again.'
      )
    } finally {
      setPasswordSaving(false)
    }
  }

  // CANCEL PASSWORD CHANGE
  const handleCancelPassword = () => {
    setPasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    })

    setShowPasswordForm(false)
  }

  // LOGOUT
  const handleLogout = () => {
    const confirmLogout = window.confirm(
      'Are you sure you want to log out?'
    )

    if (!confirmLogout) return

    localStorage.removeItem('token')
    localStorage.removeItem('user')

    navigate('/login', { replace: true })
  }

  return (
    <div className="dashboard-page">

      {/* HEADER */}
      <header className="dashboard-header">

        <div>
          <h1>Welcome, {studentName}! 👋</h1>

          <p>
            Continue your journey through India's rich heritage.
          </p>
        </div>

        <div className="dashboard-header-actions">

          <Link to="/" className="dashboard-home">
            Back to Home
          </Link>

          <button
            type="button"
            className="dashboard-logout"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            Logout
          </button>

        </div>

      </header>

      {/* STUDENT PROFILE */}
      <section className="student-profile-section">

        <div className="profile-avatar">
          <User size={35} />
        </div>

        <div className="profile-details">

          <span>STUDENT PROFILE</span>

          {profileLoading ? (
            <p>Loading profile...</p>
          ) : (
            <>
              {!isEditing ? (

                <>
                  <h2>{studentName}</h2>

                  <p>
                    <Mail size={16} />
                    {studentEmail}
                  </p>

                  <p>
                    <ShieldCheck size={16} />
                    {studentRole.charAt(0).toUpperCase() +
                      studentRole.slice(1)}
                  </p>

                  {profile?.createdAt && (
                    <p>
                      Registered:{' '}
                      {new Date(
                        profile.createdAt
                      ).toLocaleDateString()}
                    </p>
                  )}

                  <button
                    type="button"
                    className="edit-profile-button"
                    onClick={() => setIsEditing(true)}
                  >
                    <Edit size={16} />
                    Edit Profile
                  </button>
                </>

              ) : (

                <form
                  className="edit-profile-form"
                  onSubmit={handleSaveProfile}
                >

                  <label>Full Name</label>

                  <input
                    type="text"
                    name="name"
                    value={editData.name}
                    onChange={handleEditChange}
                    placeholder="Enter your name"
                    required
                  />

                  <label>Email Address</label>

                  <input
                    type="email"
                    name="email"
                    value={editData.email}
                    onChange={handleEditChange}
                    placeholder="Enter your email"
                    required
                  />

                  <div className="profile-edit-actions">

                    <button
                      type="submit"
                      className="save-profile-button"
                      disabled={saving}
                    >
                      <Save size={16} />
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>

                    <button
                      type="button"
                      className="cancel-profile-button"
                      onClick={handleCancelEdit}
                      disabled={saving}
                    >
                      <X size={16} />
                      Cancel
                    </button>

                  </div>

                </form>
              )}
            </>
          )}

        </div>

      </section>

      {/* ACCOUNT SECURITY */}
      <section className="change-password-section">

        <div className="password-heading">

          <div>
            <Lock size={24} />
            <h2>Account Security</h2>
          </div>

          {!showPasswordForm && (
            <button
              type="button"
              className="change-password-button"
              onClick={() => setShowPasswordForm(true)}
            >
              <KeyRound size={16} />
              Change Password
            </button>
          )}

        </div>

        {showPasswordForm && (

          <form
            className="change-password-form"
            onSubmit={handleChangePassword}
          >

            <label>Current Password</label>

            <input
              type="password"
              name="currentPassword"
              value={passwordData.currentPassword}
              onChange={handlePasswordChange}
              placeholder="Enter current password"
              autoComplete="current-password"
              required
            />

            <label>New Password</label>

            <input
              type="password"
              name="newPassword"
              value={passwordData.newPassword}
              onChange={handlePasswordChange}
              placeholder="Enter new password"
              autoComplete="new-password"
              minLength={6}
              required
            />

            <label>Confirm New Password</label>

            <input
              type="password"
              name="confirmPassword"
              value={passwordData.confirmPassword}
              onChange={handlePasswordChange}
              placeholder="Confirm new password"
              autoComplete="new-password"
              minLength={6}
              required
            />

            <div className="password-form-actions">

              <button
                type="submit"
                className="save-profile-button"
                disabled={passwordSaving}
              >
                <Save size={16} />
                {passwordSaving
                  ? 'Changing...'
                  : 'Update Password'}
              </button>

              <button
                type="button"
                className="cancel-profile-button"
                onClick={handleCancelPassword}
                disabled={passwordSaving}
              >
                <X size={16} />
                Cancel
              </button>

            </div>

          </form>
        )}

      </section>

      {/* DASHBOARD STATISTICS */}
      <section className="dashboard-stats">

        <div className="stat-card">
          <BookOpen size={30} />

          <div>
            <h2>
              {progressLoading ? '...' : learningProgress.length}
            </h2>
            <p>Learning Modules</p>
          </div>
        </div>

        <div className="stat-card">
          <Trophy size={30} />

          <div>
            <h2>
              {quizResultsLoading ? '...' : quizResults.length}
            </h2>
            <p>Quizzes Completed</p>
          </div>
        </div>

        <div className="stat-card">
          <TrendingUp size={30} />

          <div>
            <h2>
              {quizResultsLoading ? '...' : `${averageQuizScore}%`}
            </h2>
            <p>Average Quiz Score</p>
          </div>
        </div>

        <div className="stat-card">
          <Clock size={30} />

          <div>
            <h2>Not tracked</h2>
            <p>Learning Time</p>
          </div>
        </div>

        <div className="stat-card">
          <TrendingUp size={30} />

          <div>
            <h2>
              {progressLoading ? '...' : `${overallProgress}%`}
            </h2>
            <p>Overall Progress</p>
          </div>
        </div>

        <div className="stat-card">
          <BookOpen size={30} />

          <div>
            <h2>
              {progressLoading ? '...' : completedModules}
            </h2>
            <p>Completed Modules</p>
          </div>
        </div>

      </section>

      {/* LEARNING MODULES */}
      <section className="learning-section">

        <div className="dashboard-section-heading">

          <div>
            <span>YOUR LEARNING</span>
            <h2>Continue Learning</h2>
          </div>

          <Link to="/explore">
            Explore Heritage <ArrowRight size={18} />
          </Link>

        </div>

        {progressLoading ? (

          <p>Loading your learning progress...</p>

        ) : learningProgress.length === 0 ? (

          <div className="learning-empty-state">

            <BookOpen size={35} />

            <h3>No learning progress yet</h3>

            <p>
              Explore heritage topics and start learning
              to see your progress here.
            </p>

            <Link to="/explore">
              Explore Heritage <ArrowRight size={18} />
            </Link>

          </div>

        ) : (

          <div className="learning-grid">

            {learningProgress.map((item) => {

              const topic = item.heritageTopic

              if (!topic) return null

              const topicName =
                topic.topicName ||
                topic.name ||
                topic.title ||
                'Heritage Topic'

              const topicCategory =
                topic.topicCategory ||
                topic.category ||
                'Heritage'

              const Icon = getModuleIcon(topicCategory)

              const progress = Math.min(
                100,
                Math.max(0, Number(item.progress || 0))
              )

              const isCompleted =
                item.completed || progress === 100

              return (

                <div
                  className="learning-card"
                  key={item._id}
                >

                  <div className="learning-icon">
                    <Icon size={30} />
                  </div>

                  <span className="course-category">
                    {topicCategory}
                  </span>

                  <h3>{topicName}</h3>

                  <div className="progress-info">
                    <span>Progress</span>
                    <span>{progress}%</span>
                  </div>

                  <div
                    className="progress-bar"
                    role="progressbar"
                    aria-valuenow={progress}
                    aria-valuemin="0"
                    aria-valuemax="100"
                  >
                    <div
                      className="progress-fill"
                      style={{
                        width: `${progress}%`
                      }}
                    />
                  </div>

                  <p>
                    {isCompleted
                      ? 'Completed'
                      : 'In Progress'}
                  </p>

                  <Link to="/explore">
                    Continue Learning <ArrowRight size={16} />
                  </Link>

                  {/* DOWNLOAD CERTIFICATE */}
                  {isCompleted && (
                    <button
                      type="button"
                      className="download-certificate-button"
                      onClick={() =>
                        generateCertificate(
                          topicName,
                          item.updatedAt || item.createdAt
                        )
                      }
                    >
                      <Award size={17} />
                      Download Certificate
                    </button>
                  )}

                </div>
              )
            })}

          </div>
        )}

      </section>

      {/* RECENT QUIZ RESULTS */}
      <section className="recent-quiz-section">

        <div className="dashboard-section-heading">

          <div>
            <span>YOUR PERFORMANCE</span>
            <h2>Recent Quiz Results</h2>
          </div>

          <Link to="/quiz">
            Take Another Quiz <ArrowRight size={18} />
          </Link>

        </div>

        {quizResultsLoading ? (

          <p>Loading your quiz results...</p>

        ) : recentQuizResults.length === 0 ? (

          <div className="learning-empty-state">

            <Trophy size={35} />

            <h3>No quiz results yet</h3>

            <p>
              Complete a heritage quiz to see your results here.
            </p>

            <Link to="/quiz">
              Start Your First Quiz <ArrowRight size={18} />
            </Link>

          </div>

        ) : (

          <div className="recent-quiz-grid">

            {recentQuizResults.map((result, index) => {

              const percentage = Math.min(
                100,
                Math.max(0, Number(result.percentage || 0))
              )

              const score = result.score ?? 0
              const totalQuestions = result.totalQuestions ?? 0

              return (

                <div
                  className="recent-quiz-card"
                  key={result._id || index}
                >

                  <div className="recent-quiz-card-top">

                    <div className="recent-quiz-icon">
                      <Award size={25} />
                    </div>

                    <span className="quiz-result-percentage">
                      {percentage}%
                    </span>

                  </div>

                  <h3>{getQuizTopic(result)}</h3>

                  <div className="recent-quiz-score">
                    <Trophy size={17} />

                    <span>
                      Score: {score}/{totalQuestions}
                    </span>
                  </div>

                  <div className="recent-quiz-progress">
                    <div
                      className="recent-quiz-progress-fill"
                      style={{
                        width: `${percentage}%`
                      }}
                    />
                  </div>

                  <div className="recent-quiz-card-bottom">

                    <span className="quiz-performance">
                      {getQuizPerformance(percentage)}
                    </span>

                    <span className="quiz-date">
                      <Calendar size={14} />
                      {getQuizDate(result)}
                    </span>

                  </div>

                </div>
              )
            })}

          </div>
        )}

      </section>

      {/* STUDENT LEADERBOARD */}
      <section className="leaderboard-section">

        <div className="dashboard-section-heading">

          <div>
            <span>TOP PERFORMERS</span>
            <h2>
              <Trophy size={25} />
              Student Leaderboard
            </h2>
          </div>

          <span className="leaderboard-top-label">
            TOP 10 STUDENTS
          </span>

        </div>

        {leaderboardLoading ? (

          <p>Loading student leaderboard...</p>

        ) : leaderboard.length === 0 ? (

          <div className="learning-empty-state">

            <Trophy size={35} />

            <h3>No leaderboard rankings yet</h3>

            <p>
              Complete quizzes to appear on the student leaderboard.
            </p>

            <Link to="/quiz">
              Take a Quiz <ArrowRight size={18} />
            </Link>

          </div>

        ) : (

          <div className="leaderboard-table-wrapper">

            <table className="leaderboard-table">

              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Student</th>
                  <th>Quizzes Completed</th>
                  <th>Average Score</th>
                </tr>
              </thead>

              <tbody>

                {leaderboard.map((student) => {

                  const isCurrentStudent =
                    String(student.studentId) ===
                    String(profile?._id || savedUser._id)

                  return (

                    <tr
                      key={student.studentId}
                      className={isCurrentStudent ? 'current-student' : ''}
                    >

                      <td className="leaderboard-rank">
                        {getRankIcon(student.rank)}
                      </td>

                      <td className="leaderboard-student-name">
                        <User size={18} />

                        <span>
                          {student.name || 'Student'}

                          {isCurrentStudent && (
                            <small> (You)</small>
                          )}
                        </span>
                      </td>

                      <td>
                        {student.totalQuizzes}
                      </td>

                      <td className="leaderboard-score">
                        {student.averageScore}%
                      </td>

                    </tr>
                  )
                })}

              </tbody>

            </table>

          </div>
        )}

      </section>

      {/* LEARNING ACHIEVEMENTS */}
      <section className="achievements-section">

        <div className="dashboard-section-heading">

          <div>
            <span>YOUR REWARDS</span>
            <h2>Learning Achievements</h2>
          </div>

          <div className="achievement-count">
            <Trophy size={18} />

            {quizResultsLoading || progressLoading
              ? 'Loading...'
              : `${unlockedAchievements}/${achievements.length} Unlocked`}
          </div>

        </div>

        <p className="achievement-description">
          Complete quizzes and learning modules to unlock
          achievements and become a Heritage Champion.
        </p>

        {quizResultsLoading || progressLoading ? (

          <p>Loading your achievements...</p>

        ) : (

          <div className="achievements-grid">

            {achievements.map((achievement) => (

              <div
                key={achievement.id}
                className={`achievement-card ${
                  achievement.unlocked ? 'unlocked' : 'locked'
                }`}
              >

                <div className="achievement-icon">
                  {achievement.icon}
                </div>

                <h3>{achievement.title}</h3>

                <p>{achievement.description}</p>

                <span className="achievement-status">

                  {achievement.unlocked ? (
                    <>
                      <CheckCircle size={15} />
                      Unlocked
                    </>
                  ) : (
                    <>
                      <Lock size={14} />
                      Locked
                    </>
                  )}

                </span>

              </div>

            ))}

          </div>
        )}

      </section>

      {/* QUIZ SECTION */}
      <section className="dashboard-quiz">

        <div>
          <span>TEST YOUR KNOWLEDGE</span>

          <h2>Ready for a Heritage Quiz?</h2>

          <p>
            Challenge yourself and discover how much you have learned.
          </p>
        </div>

        <Link to="/quiz">
          Start Quiz <ArrowRight size={18} />
        </Link>

      </section>

    </div>
  )
}

export default StudentDashboard