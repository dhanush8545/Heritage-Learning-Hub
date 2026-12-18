import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
  Search,
  MapPin,
  ArrowRight,
  Landmark,
  Palette,
  Music,
  CalendarDays,
  BookOpen
} from 'lucide-react'

import { useHeritage } from '../context/HeritageContext'
import './HeritageExplorer.css'

function HeritageExplorer() {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedState, setSelectedState] = useState('All')

  const { topics = [] } = useHeritage()

  const categories = [
    { name: 'All', icon: BookOpen },
    { name: 'Monuments', icon: Landmark },
    { name: 'Art & Craft', icon: Palette },
    { name: 'Music & Dance', icon: Music },
    { name: 'Festivals', icon: CalendarDays }
  ]

  // Default heritage topics
  const heritageData = [
    {
      id: 'taj-mahal',
      name: 'Taj Mahal',
      state: 'Uttar Pradesh',
      category: 'Monuments',
      description: 'A magnificent white marble mausoleum built by Mughal emperor Shah Jahan.',
      image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800'
    },
    {
      id: 'hampi',
      name: 'Hampi',
      state: 'Karnataka',
      category: 'Monuments',
      description: 'The remains of the historic capital of the Vijayanagara Empire.',
      image: 'https://images.unsplash.com/photo-1600100397608-f010e9e9c7e9?w=800'
    },
    {
      id: 'kathakali',
      name: 'Kathakali',
      state: 'Kerala',
      category: 'Music & Dance',
      description: 'A traditional dance-drama known for elaborate costumes and facial expressions.',
      image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=800'
    },
    {
      id: 'durga-puja',
      name: 'Durga Puja',
      state: 'West Bengal',
      category: 'Festivals',
      description: 'A major festival celebrating Goddess Durga through art and cultural traditions.',
      image: 'https://images.unsplash.com/photo-1604608672516-6f8f6b2e2f7e?w=800'
    },
    {
      id: 'madhubani-painting',
      name: 'Madhubani Painting',
      state: 'Bihar',
      category: 'Art & Craft',
      description: 'A traditional folk art style featuring intricate patterns and natural themes.',
      image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800'
    },
    {
      id: 'konark-sun-temple',
      name: 'Konark Sun Temple',
      state: 'Odisha',
      category: 'Monuments',
      description: 'A historic temple designed as a monumental stone chariot dedicated to the Sun God.',
      image: 'https://images.unsplash.com/photo-1606293926075-69a00dbfde81?w=800'
    }
  ]

  // Convert MongoDB topics into explorer format
  const adminTopics = topics.map((topic) => ({
    id: String(topic._id || topic.id),
    name: topic.name || '',
    state: topic.location || '',
    category: topic.category || '',
    description: topic.description || '',
    image:
      topic.image ||
      'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=800'
  }))

  // Avoid duplicate topics when an admin adds an existing topic
  const adminNames = adminTopics.map((topic) =>
    topic.name.toLowerCase().trim()
  )

  const allHeritage = [
    ...heritageData.filter(
      (item) => !adminNames.includes(item.name.toLowerCase().trim())
    ),
    ...adminTopics
  ]

  // Automatically create location filter options
  const states = [
    'All',
    ...new Set(
      allHeritage
        .map((item) => item.state)
        .filter(Boolean)
        .sort()
    )
  ]

  // Search and filter topics
  const filteredHeritage = allHeritage.filter((item) => {
    const searchText = search.toLowerCase()

    const matchesSearch =
      item.name.toLowerCase().includes(searchText) ||
      item.state.toLowerCase().includes(searchText) ||
      item.description.toLowerCase().includes(searchText)

    const matchesCategory =
      selectedCategory === 'All' ||
      item.category === selectedCategory

    const matchesState =
      selectedState === 'All' ||
      item.state === selectedState

    return matchesSearch && matchesCategory && matchesState
  })

  return (
    <div className="explorer-page">

      <header className="explorer-hero">
        <div className="explorer-hero-content">
          <span>DISCOVER INCREDIBLE INDIA</span>

          <h1>Explore India's Heritage</h1>

          <p>
            Travel through India's history, culture, traditions and
            remarkable heritage.
          </p>
        </div>
      </header>

      <section className="explorer-container">

        <div className="explorer-heading">
          <div>
            <span>HERITAGE COLLECTION</span>

            <h2>Discover & Explore</h2>

            <p>
              Find something fascinating about India's cultural identity.
            </p>
          </div>

          <div className="heritage-count">
            {filteredHeritage.length} Results
          </div>
        </div>

        {/* Search */}
        <div className="explorer-search">
          <Search size={21} />

          <input
            type="text"
            placeholder="Search heritage or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Filters */}
        <div className="filter-section">

          <h3>Explore by Category</h3>

          <div className="category-filters">
            {categories.map((category) => {
              const Icon = category.icon

              return (
                <button
                  key={category.name}
                  className={
                    selectedCategory === category.name
                      ? 'filter-btn selected'
                      : 'filter-btn'
                  }
                  onClick={() => setSelectedCategory(category.name)}
                >
                  <Icon size={18} />

                  {category.name}
                </button>
              )
            })}
          </div>

          {/* Dynamic location filter */}
          <div className="state-filter">
            <label htmlFor="state">Explore by Location:</label>

            <select
              id="state"
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
            >
              {states.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>

        </div>

        {/* Heritage Cards */}
        <div className="explorer-grid">

          {filteredHeritage.length > 0 ? (

            filteredHeritage.map((item) => (

              <article className="explorer-card" key={item.id}>

                <div className="explorer-card-image">
                  <img
                    src={item.image}
                    alt={item.name}
                  />

                  <span>{item.category}</span>
                </div>

                <div className="explorer-card-content">

                  <div className="explorer-location">
                    <MapPin size={15} />

                    {item.state}
                  </div>

                  <h3>{item.name}</h3>

                  <p>{item.description}</p>

                  <Link
                    to={`/heritage/${item.id}`}
                    className="discover-btn"
                  >
                    Explore Details

                    <ArrowRight size={16} />
                  </Link>

                </div>

              </article>

            ))

          ) : (

            <div className="no-results">
              <h3>No heritage found</h3>

              <p>
                Try changing your search or filters.
              </p>
            </div>

          )}

        </div>

      </section>

    </div>
  )
}

export default HeritageExplorer