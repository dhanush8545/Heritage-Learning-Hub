import { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'

import {
  ArrowLeft,
  MapPin,
  BookOpen,
  Landmark,
  CheckCircle,
  TrendingUp
} from 'lucide-react'

import { useHeritage } from '../context/HeritageContext'
import './HeritageDetails.css'

const API_URL = 'https://heritage-learning-hub-eu21.onrender.com/api'

const heritageData = [
  {
    id: 'taj-mahal',
    name: 'Taj Mahal',
    location: 'Agra, Uttar Pradesh',
    category: 'Monument',
    image: 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=1200',
    description: "The Taj Mahal is one of India's most celebrated historical monuments.",
    history: 'The Taj Mahal was commissioned by Mughal Emperor Shah Jahan in memory of his wife Mumtaz Mahal. Its construction began in 1632 and was completed in the following decades.',
    significance: 'It is admired for its Mughal architecture, detailed marble work and beautiful gardens. It is also a UNESCO World Heritage Site.',
    facts: [
      'Located in Agra, Uttar Pradesh.',
      'Built mainly using white marble.',
      'Recognised as a UNESCO World Heritage Site.'
    ]
  },
  {
    id: 'hampi',
    name: 'Hampi',
    location: 'Karnataka, India',
    category: 'Historical Site',
    image: 'https://images.unsplash.com/photo-1600100397608-f010e9e9c7e9?w=1200',
    description: 'Hampi is an important historical site known for its ancient ruins and temples.',
    history: 'Hampi was the capital of the Vijayanagara Empire. It became a major centre of trade, culture and architecture during the empire.',
    significance: 'Its temples, monuments and stone structures provide valuable evidence of the history and architecture of the Vijayanagara period.',
    facts: [
      'Located in Karnataka.',
      'Associated with the Vijayanagara Empire.',
      'Recognised as a UNESCO World Heritage Site.'
    ]
  },
  {
    id: 'kathakali',
    name: 'Kathakali',
    location: 'Kerala, India',
    category: 'Traditional Art',
    image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=1200',
    description: 'Kathakali is a traditional dance-drama form from Kerala.',
    history: 'Kathakali developed in Kerala over several centuries. It combines dance, music, elaborate costumes and expressive facial movements to tell stories.',
    significance: 'It is an important part of Kerala’s cultural heritage and preserves stories from Indian epics and traditional literature.',
    facts: [
      'Originated in Kerala.',
      'Known for colourful costumes and makeup.',
      'Uses facial expressions and hand gestures to tell stories.'
    ]
  },
  {
    id: 'durga-puja',
    name: 'Durga Puja',
    location: 'West Bengal, India',
    category: 'Festival',
    image: 'https://images.unsplash.com/photo-1604608672516-6f8f6b2e2f7e?w=1200',
    description: 'Durga Puja is a major festival celebrated with devotion and cultural events.',
    history: 'Durga Puja celebrates Goddess Durga and her victory over the buffalo demon Mahishasura. It is especially celebrated across West Bengal.',
    significance: 'The festival brings communities together through artistic decorations, cultural performances and religious celebrations.',
    facts: [
      'Widely celebrated in West Bengal.',
      'Dedicated to Goddess Durga.',
      'Recognised by UNESCO as Intangible Cultural Heritage.'
    ]
  },
  {
    id: 'madhubani-painting',
    name: 'Madhubani Painting',
    location: 'Bihar, India',
    category: 'Art & Craft',
    image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=1200',
    description: 'Madhubani painting is a traditional art form known for its colourful patterns.',
    history: 'Madhubani painting originated in the Mithila region of Bihar. Traditionally, people created these paintings on walls and floors during festivals and special occasions.',
    significance: 'The art form preserves regional stories, beliefs, nature-inspired designs and traditional artistic techniques.',
    facts: [
      'Originated in the Mithila region of Bihar.',
      'Known for intricate patterns and vibrant colours.',
      'Traditionally created using natural materials.'
    ]
  },
  {
    id: 'konark-sun-temple',
    name: 'Konark Sun Temple',
    location: 'Odisha, India',
    category: 'Monument',
    image: 'https://images.unsplash.com/photo-1606293926075-69a00dbfde81?w=1200',
    description: 'The Konark Sun Temple is a remarkable example of ancient Indian temple architecture.',
    history: 'The temple was built in the 13th century by King Narasimhadeva I of the Eastern Ganga dynasty.',
    significance: 'Designed as a giant stone chariot dedicated to the Sun God, it is celebrated for its architecture and detailed stone carvings.',
    facts: [
      'Located in Odisha.',
      'Dedicated to the Sun God.',
      'Recognised as a UNESCO World Heritage Site.'
    ]
  }
]

function HeritageDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { topics = [] } = useHeritage()

  const [databaseTopics, setDatabaseTopics] = useState([])
  const [currentProgress, setCurrentProgress] = useState(0)
  const [progressLoading, setProgressLoading] = useState(false)
  const [savingProgress, setSavingProgress] = useState(false)
  const [progressMessage, setProgressMessage] = useState('')

  const token = localStorage.getItem('token')

  // FIND EXISTING HERITAGE TOPIC
  const existingHeritage = heritageData.find(
    (item) => item.id === id
  )

  // FIND ADMIN-ADDED TOPIC
  const adminHeritage = topics.find(
    (item) => String(item.id || item._id) === String(id)
  )

  // CONVERT ADMIN TOPIC INTO DETAILS FORMAT
  const addedHeritage = adminHeritage
    ? {
        id: String(adminHeritage.id || adminHeritage._id),
        name: adminHeritage.name || adminHeritage.topicName,
        location: adminHeritage.location || adminHeritage.topicLocation,
        category: adminHeritage.category || adminHeritage.topicCategory,
        image: adminHeritage.image || 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=1200',
        description: adminHeritage.description || adminHeritage.topicDescription,
        history: adminHeritage.description || adminHeritage.topicDescription,
        significance: adminHeritage.description || adminHeritage.topicDescription,
        facts: [
          `Category: ${adminHeritage.category || adminHeritage.topicCategory}`,
          `Location: ${adminHeritage.location || adminHeritage.topicLocation}`,
          'Added through the Heritage Admin Dashboard.'
        ]
      }
    : null

  const heritage = existingHeritage || addedHeritage

  // FETCH HERITAGE TOPICS FROM MONGODB
  useEffect(() => {
    const fetchDatabaseTopics = async () => {
      try {
        const response = await axios.get(`${API_URL}/heritage`)

        const results = Array.isArray(response.data)
          ? response.data
          : response.data.results || response.data.heritage || []

        setDatabaseTopics(results)

      } catch (error) {
        console.error('Unable to fetch heritage topics:', error)
      }
    }

    fetchDatabaseTopics()
  }, [])

  // FIND MATCHING MONGODB TOPIC
  const databaseHeritage = databaseTopics.find((item) => {
    const databaseName = (
      item.topicName ||
      item.name ||
      item.title ||
      ''
    ).trim().toLowerCase()

    const displayedName = (
      heritage?.name || ''
    ).trim().toLowerCase()

    return (
      String(item._id) === String(id) ||
      databaseName === displayedName
    )
  })

  // FETCH EXISTING STUDENT PROGRESS
  useEffect(() => {
    const fetchProgress = async () => {
      if (!token || !databaseHeritage?._id) {
        return
      }

      try {
        setProgressLoading(true)

        const response = await axios.get(
          `${API_URL}/learning-progress/my-progress`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const results = response.data.results || []

        const savedProgress = results.find(
          (item) =>
            String(item.heritageTopic?._id || item.heritageTopic) ===
            String(databaseHeritage._id)
        )

        setCurrentProgress(savedProgress?.progress || 0)

      } catch (error) {
        console.error('Unable to fetch learning progress:', error)

      } finally {
        setProgressLoading(false)
      }
    }

    fetchProgress()
  }, [token, databaseHeritage?._id])

  // SAVE LEARNING PROGRESS
  const handleProgressUpdate = async (progressValue) => {
    if (!token) {
      alert('Please log in as a student to save your learning progress.')
      navigate('/login')
      return
    }

    if (!databaseHeritage?._id) {
      setProgressMessage(
        'This topic is not available in the database yet, so progress cannot be saved.'
      )
      return
    }

    try {
      setSavingProgress(true)
      setProgressMessage('')

      const response = await axios.post(
        `${API_URL}/learning-progress`,
        {
          heritageTopic: databaseHeritage._id,
          progress: progressValue
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const savedValue = response.data.result.progress

      setCurrentProgress(savedValue)

      setProgressMessage(
        savedValue === 100
          ? 'Congratulations! You completed this learning module.'
          : 'Your learning progress has been saved successfully.'
      )

    } catch (error) {
      console.error('Progress update failed:', error)

      setProgressMessage(
        error.response?.data?.message ||
        'Unable to save learning progress. Please try again.'
      )

    } finally {
      setSavingProgress(false)
    }
  }

  // TOPIC NOT FOUND
  if (!heritage) {
    return (
      <div className="details-not-found">
        <h2>Heritage item not found</h2>

        <Link to="/explore">
          Back to Heritage Explorer
        </Link>
      </div>
    )
  }

  return (
    <div className="details-page">

      {/* BACK BUTTON */}
      <Link to="/explore" className="back-link">
        <ArrowLeft size={18} />
        Back to Explore
      </Link>

      {/* HERO SECTION */}
      <div className="details-hero">

        <img
          src={heritage.image}
          alt={heritage.name}
        />

        <div className="details-hero-overlay">

          <span>{heritage.category}</span>

          <h1>{heritage.name}</h1>

          <p>
            <MapPin size={18} />
            {heritage.location}
          </p>

        </div>
      </div>

      {/* DETAILS CONTENT */}
      <div className="details-content">

        {/* INTRODUCTION */}
        <section className="details-intro">

          <span className="details-tag">
            DISCOVER HERITAGE
          </span>

          <h2>{heritage.name}</h2>

          <p>{heritage.description}</p>

        </section>

        {/* HISTORY */}
        <section className="details-section">

          <h2>
            <BookOpen size={24} />
            History
          </h2>

          <p>{heritage.history}</p>

        </section>

        {/* SIGNIFICANCE */}
        <section className="details-section">

          <h2>
            <Landmark size={24} />
            Cultural Significance
          </h2>

          <p>{heritage.significance}</p>

        </section>

        {/* INTERESTING FACTS */}
        <section className="details-section">

          <h2>Interesting Facts</h2>

          <ul>
            {heritage.facts.map((fact, index) => (
              <li key={index}>{fact}</li>
            ))}
          </ul>

        </section>

        {/* LEARNING PROGRESS */}
        <section className="details-section learning-progress-section">

          <h2>
            <TrendingUp size={24} />
            Your Learning Progress
          </h2>

          {progressLoading ? (
            <p>Loading your progress...</p>
          ) : (
            <>

              <div className="progress-info">
                <span>Completed</span>
                <strong>{currentProgress}%</strong>
              </div>

              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    width: `${currentProgress}%`
                  }}
                ></div>
              </div>

              <p>
                {currentProgress === 100
                  ? 'You have completed this module!'
                  : 'Update your progress as you learn this heritage topic.'}
              </p>

              {/* CORRECTED PROGRESS BUTTONS */}
              <div className="progress-buttons">

                {[25, 50, 75, 100].map((value) => (
                  <button
                    key={value}
                    type="button"
                    disabled={savingProgress}
                    onClick={() => handleProgressUpdate(value)}
                  >
                    {savingProgress
                      ? 'Saving...'
                      : `${value}%`}
                  </button>
                ))}

              </div>

              {currentProgress === 100 && (
                <p className="progress-completed">
                  <CheckCircle size={18} />
                  Module Completed
                </p>
              )}

              {progressMessage && (
                <p className="progress-message">
                  {progressMessage}
                </p>
              )}

              {!databaseHeritage && (
                <p>
                  Progress saving is available for topics stored in MongoDB.
                </p>
              )}

            </>
          )}

        </section>

        {/* EXPLORE MORE */}
        <Link
          to="/explore"
          className="details-button"
        >
          Explore More Heritage
        </Link>

      </div>

    </div>
  )
}

export default HeritageDetails