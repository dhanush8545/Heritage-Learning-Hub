import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

import {
  LayoutDashboard,
  BookOpen,
  Users,
  ClipboardCheck,
  Plus,
  ArrowRight,
  Pencil,
  Trash2,
  X,
  Search,
  Filter,
  LogOut
} from 'lucide-react'

import './AdminDashboard.css'

const API_URL = 'https://heritage-learning-hub-eu21.onrender.com/api'

function AdminDashboard() {
  const navigate = useNavigate()

  const [topics, setTopics] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [expandedDescriptions, setExpandedDescriptions] = useState({})
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')

  const [topicName, setTopicName] = useState('')
  const [topicLocation, setTopicLocation] = useState('')
  const [topicCategory, setTopicCategory] = useState('Monuments')
  const [topicDescription, setTopicDescription] = useState('')
  const [topicImage, setTopicImage] = useState('')
  const [editingId, setEditingId] = useState(null)

  // Authentication
  function getToken() {
    return localStorage.getItem('token')
  }

  function getConfig() {
    return {
      headers: {
        Authorization: `Bearer ${getToken()}`
      }
    }
  }

  // Logout
  function handleLogout() {
    const confirmLogout = window.confirm(
      'Are you sure you want to log out?'
    )

    if (!confirmLogout) return

    localStorage.removeItem('token')
    localStorage.removeItem('user')

    navigate('/login', { replace: true })
  }

  // Fetch topics from MongoDB
  async function fetchTopics() {
    try {
      setLoading(true)

      const response = await axios.get(`${API_URL}/heritage`)
      setTopics(response.data)
    } catch (error) {
      console.error('Fetch Error:', error)
      alert('Unable to load heritage topics.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTopics()
  }, [])

  // Search and category filter
  const filteredTopics = topics.filter((topic) => {
    const search = searchTerm.toLowerCase().trim()

    const matchesSearch =
      (topic.name || '').toLowerCase().includes(search) ||
      (topic.location || '').toLowerCase().includes(search) ||
      (topic.description || '').toLowerCase().includes(search)

    const matchesCategory =
      selectedCategory === 'All' ||
      topic.category === selectedCategory

    return matchesSearch && matchesCategory
  })

  // Read More / Read Less
  function toggleDescription(id) {
    setExpandedDescriptions((previous) => ({
      ...previous,
      [id]: !previous[id]
    }))
  }

  // Image upload
  function handleImageUpload(event) {
    const file = event.target.files[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image size must be less than 5 MB.')
      event.target.value = ''
      return
    }

    const reader = new FileReader()

    reader.onloadend = () => {
      setTopicImage(reader.result)
    }

    reader.readAsDataURL(file)
  }

  // Reset form
  function resetForm() {
    setTopicName('')
    setTopicLocation('')
    setTopicCategory('Monuments')
    setTopicDescription('')
    setTopicImage('')
    setEditingId(null)
    setShowForm(false)
  }

  // Add or update topic
  async function handleAddTopic(event) {
    event.preventDefault()

    if (!getToken()) {
      alert('Please log in as an admin first.')
      navigate('/login')
      return
    }

    const topicData = {
      name: topicName.trim(),
      location: topicLocation.trim(),
      category: topicCategory,
      description: topicDescription.trim(),
      image: topicImage
    }

    try {
      setSaving(true)

      if (editingId) {
        await axios.put(
          `${API_URL}/heritage/${editingId}`,
          topicData,
          getConfig()
        )

        alert('Heritage topic updated successfully!')
      } else {
        await axios.post(
          `${API_URL}/heritage`,
          topicData,
          getConfig()
        )

        alert('Heritage topic added successfully!')
      }

      resetForm()
      await fetchTopics()

    } catch (error) {
      console.error('Save Error:', error)

      if (error.response?.status === 401) {
        alert('Your session has expired. Please log in again.')
        handleSessionExpired()
        return
      }

      alert(
        error.response?.data?.message ||
        'Unable to save topic. Please check your admin login.'
      )
    } finally {
      setSaving(false)
    }
  }

  // Handle expired session
  function handleSessionExpired() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login', { replace: true })
  }

  // Delete topic
  async function handleDeleteTopic(id) {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this topic?'
    )

    if (!confirmDelete) return

    try {
      await axios.delete(
        `${API_URL}/heritage/${id}`,
        getConfig()
      )

      alert('Heritage topic deleted successfully!')

      if (editingId === id) {
        resetForm()
      }

      await fetchTopics()

    } catch (error) {
      console.error('Delete Error:', error)

      if (error.response?.status === 401) {
        alert('Your session has expired. Please log in again.')
        handleSessionExpired()
        return
      }

      alert(
        error.response?.data?.message ||
        'Unable to delete topic.'
      )
    }
  }

  // Edit topic
  function handleEditTopic(topic) {
    setTopicName(topic.name || '')
    setTopicLocation(topic.location || '')
    setTopicCategory(topic.category || 'Monuments')
    setTopicDescription(topic.description || '')
    setTopicImage(topic.image || '')
    setEditingId(topic._id)
    setShowForm(true)

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  return (
    <div className="admin-dashboard">

      {/* Header */}
      <header className="admin-header">

        <div>
          <p className="admin-label">ADMIN PANEL</p>
          <h1>Welcome, Admin!</h1>
          <p>Manage heritage learning content and users.</p>
        </div>

        {/* Header Buttons */}
        <div
          style={{
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap',
            alignItems: 'center'
          }}
        >
          <Link to="/" className="admin-home-link">
            Back to Home
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '12px 20px',
              backgroundColor: '#dc2626',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '14px'
            }}
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>

      </header>

      {/* Statistics */}
      <section className="admin-stats">

        <div className="admin-stat-card">
          <BookOpen size={28} />
          <h2>{6 + topics.length}</h2>
          <p>Heritage Topics</p>
        </div>

        <div className="admin-stat-card">
          <Users size={28} />
          <h2>120</h2>
          <p>Registered Users</p>
        </div>

        <div className="admin-stat-card">
          <ClipboardCheck size={28} />
          <h2>8</h2>
          <p>Pending Approvals</p>
        </div>

      </section>

      {/* Content Management */}
      <section className="admin-management">

        <h2>Content Management</h2>
        <p>Manage heritage topics and learning materials.</p>

        {/* Add Content */}
        <div className="admin-management-card">

          <div>
            <Plus size={24} />
            <h3>Add Heritage Content</h3>
            <p>Create a new heritage learning topic.</p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (showForm) {
                resetForm()
              } else {
                setShowForm(true)
              }
            }}
          >
            {showForm ? 'Close Form' : 'Add Content'}
          </button>

        </div>

        {/* Add / Edit Form */}
        {showForm && (
          <form
            className="admin-content-form"
            onSubmit={handleAddTopic}
          >

            <h3>
              {editingId
                ? 'Edit Heritage Topic'
                : 'Add New Heritage Topic'}
            </h3>

            <label>
              Topic Name

              <input
                type="text"
                value={topicName}
                onChange={(event) =>
                  setTopicName(event.target.value)
                }
                placeholder="e.g. Mysore Palace"
                required
              />
            </label>

            <label>
              Location

              <input
                type="text"
                value={topicLocation}
                onChange={(event) =>
                  setTopicLocation(event.target.value)
                }
                placeholder="e.g. Mysuru, Karnataka"
                required
              />
            </label>

            <label>
              Category

              <select
                value={topicCategory}
                onChange={(event) =>
                  setTopicCategory(event.target.value)
                }
              >
                <option>Monuments</option>
                <option>Art & Culture</option>
                <option>Festivals</option>
                <option>History</option>
              </select>
            </label>

            <label>
              Description

              <textarea
                value={topicDescription}
                onChange={(event) =>
                  setTopicDescription(event.target.value)
                }
                placeholder="Write a short description..."
                required
              />
            </label>

            {/* Image Upload */}
            <label>
              Upload Heritage Image

              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
              />
            </label>

            {/* Image Preview */}
            {topicImage && (
              <div className="admin-image-preview">
                <p>Image Preview:</p>

                <img
                  src={topicImage}
                  alt="Heritage Preview"
                  style={{
                    width: '200px',
                    height: '140px',
                    objectFit: 'cover',
                    borderRadius: '10px'
                  }}
                />

                <button
                  type="button"
                  onClick={() => setTopicImage('')}
                >
                  Remove Image
                </button>
              </div>
            )}

            {/* Form Buttons */}
            <div className="admin-form-buttons">

              <button
                type="submit"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Topic'
                    : 'Save Topic'}
              </button>

              <button
                type="button"
                className="admin-cancel-btn"
                onClick={resetForm}
              >
                <X size={18} />
                Cancel
              </button>

            </div>

          </form>
        )}

        {/* Manage Added Topics */}
        <div className="admin-added-topics">

          <h3>Manage Added Topics</h3>

          {/* Search and Filter */}
          <div
            className="admin-topic-filters"
            style={{
              display: 'flex',
              gap: '15px',
              flexWrap: 'wrap',
              margin: '20px 0'
            }}
          >

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                flex: '1',
                minWidth: '220px'
              }}
            >
              <Search size={20} />

              <input
                type="text"
                placeholder="Search heritage topics..."
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #ccc',
                  borderRadius: '8px'
                }}
              />
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <Filter size={20} />

              <select
                value={selectedCategory}
                onChange={(event) =>
                  setSelectedCategory(event.target.value)
                }
                style={{
                  padding: '12px',
                  border: '1px solid #ccc',
                  borderRadius: '8px'
                }}
              >
                <option value="All">All Categories</option>
                <option value="Monuments">Monuments</option>
                <option value="Art & Culture">Art & Culture</option>
                <option value="Festivals">Festivals</option>
                <option value="History">History</option>
              </select>
            </div>

          </div>

          <p>
            Showing {filteredTopics.length} of {topics.length} topics
          </p>

          {loading ? (
            <p>Loading heritage topics...</p>
          ) : filteredTopics.length === 0 ? (
            <p>No matching heritage topics found.</p>
          ) : (

            filteredTopics.map((topic) => (

              <div
                className="admin-added-topic"
                key={topic._id}
              >

                <div>

                  {topic.image && (
                    <img
                      src={topic.image}
                      alt={topic.name}
                      style={{
                        width: '100px',
                        height: '70px',
                        objectFit: 'cover',
                        borderRadius: '8px',
                        marginBottom: '10px'
                      }}
                    />
                  )}

                  <h4>{topic.name}</h4>

                  <p>
                    {topic.location} · {topic.category}
                  </p>

                  {/* Description */}
                  <p
                    style={{
                      display: expandedDescriptions[topic._id]
                        ? 'block'
                        : '-webkit-box',
                      WebkitLineClamp: expandedDescriptions[topic._id]
                        ? 'unset'
                        : 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      lineHeight: '1.6',
                      overflowWrap: 'anywhere'
                    }}
                  >
                    {topic.description}
                  </p>

                  {/* Read More */}
                  {topic.description?.length > 150 && (
                    <button
                      type="button"
                      onClick={() =>
                        toggleDescription(topic._id)
                      }
                      style={{
                        border: 'none',
                        background: 'none',
                        color: '#2563eb',
                        cursor: 'pointer',
                        padding: '5px 0',
                        fontWeight: '600'
                      }}
                    >
                      {expandedDescriptions[topic._id]
                        ? 'Read Less'
                        : 'Read More'}
                    </button>
                  )}

                </div>

                {/* Edit and Delete */}
                <div className="admin-topic-actions">

                  <button
                    type="button"
                    className="admin-edit-btn"
                    onClick={() => handleEditTopic(topic)}
                  >
                    <Pencil size={16} />
                    Edit
                  </button>

                  <button
                    type="button"
                    className="admin-delete-btn"
                    onClick={() => handleDeleteTopic(topic._id)}
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>

                </div>

              </div>

            ))

          )}

        </div>

        {/* Existing Content */}
        <div className="admin-management-card">

          <div>
            <LayoutDashboard size={24} />
            <h3>Manage Existing Content</h3>
            <p>Review existing heritage topics.</p>
          </div>

          <Link
            to="/explore"
            className="admin-action-link"
          >
            View Topics <ArrowRight size={18} />
          </Link>

        </div>

      </section>

    </div>
  )
}

export default AdminDashboard