import { lazy, Suspense, useState } from 'react'

import {
  Menu,
  X,
  Search,
  ArrowRight,
  Landmark,
  Palette,
  Music,
  Drama,
  BookOpen,
  MapPin,
  CalendarDays,
  Globe,
  LoaderCircle
} from 'lucide-react'

import './App.css'

import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate
} from 'react-router-dom'

// Lazy-loaded pages
const HeritageExplorer = lazy(() => import('./pages/HeritageExplorer'))
const HeritageDetails = lazy(() => import('./pages/HeritageDetails'))
const Register = lazy(() => import('./pages/Register'))
const Login = lazy(() => import('./pages/Login'))
const StudentDashboard = lazy(() => import('./pages/StudentDashboard'))
const Quiz = lazy(() => import('./pages/Quiz'))
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'))

// Loading component
function PageLoader() {
  return (
    <div className="page-loader">
      <LoaderCircle size={35} className="loader-icon" />
      <p>Loading Heritage Learning Hub...</p>
    </div>
  )
}

// Protected Route
function ProtectedRoute({ children, requiredRole }) {
  const token = localStorage.getItem('token')
  const savedUser = localStorage.getItem('user')

  let user = null

  try {
    user = savedUser ? JSON.parse(savedUser) : null
  } catch {
    user = null
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />
  }

  if (user.role !== requiredRole) {
    return <Navigate to="/" replace />
  }

  return children
}

// Home Page
function Home() {
  const [menuOpen, setMenuOpen] = useState(false)

  const categories = [
    { name: 'Monuments', icon: Landmark, count: '120+ Heritage Sites' },
    { name: 'Art & Craft', icon: Palette, count: '80+ Art Forms' },
    { name: 'Music & Dance', icon: Music, count: '60+ Traditions' },
    { name: 'Festivals', icon: CalendarDays, count: '100+ Celebrations' },
    { name: 'Traditions', icon: Drama, count: '90+ Cultural Stories' },
    { name: 'History', icon: BookOpen, count: '150+ Stories' }
  ]

  const heritageSites = [
    {
      name: 'Taj Mahal',
      location: 'Agra, Uttar Pradesh',
      category: 'Monument',
      image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800'
    },
    {
      name: 'Hampi',
      location: 'Karnataka, India',
      category: 'Historical Site',
      image: 'https://images.unsplash.com/photo-1600100397608-f010e9e9c7e9?w=800'
    },
    {
      name: 'Kathakali',
      location: 'Kerala, India',
      category: 'Traditional Art',
      image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=800'
    }
  ]

  return (
    <div className="app">

      <nav className="navbar">
        <Link to="/" className="brand">
          <span className="brand-icon">🏛️</span>
          <span>
            Heritage<span className="brand-highlight">Hub</span>
          </span>
        </Link>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <div className={`nav-links ${menuOpen ? 'active' : ''}`}>
          <Link to="/" onClick={() => setMenuOpen(false)}>Home</Link>
          <Link to="/explore" onClick={() => setMenuOpen(false)}>Explore Heritage</Link>
          <a href="#categories" onClick={() => setMenuOpen(false)}>Categories</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About Us</a>

          <Link to="/login" className="login-btn" onClick={() => setMenuOpen(false)}>
            Login
          </Link>

          <Link to="/register" className="login-btn" onClick={() => setMenuOpen(false)}>
            Register
          </Link>

          <Link to="/student-dashboard" className="login-btn" onClick={() => setMenuOpen(false)}>
            Student Dashboard
          </Link>

          <Link to="/admin-dashboard" className="login-btn" onClick={() => setMenuOpen(false)}>
            Admin Dashboard
          </Link>
        </div>
      </nav>

      <header className="hero-section">
        <div className="hero-overlay">
          <div className="hero-content">

            <span className="hero-tag">
              Discover India's Rich Heritage
            </span>

            <h1>
              Explore the Stories<br />
              Behind Our <span>Heritage</span>
            </h1>

            <p>
              Discover India's magnificent monuments, vibrant traditions,
              timeless art forms and fascinating history.
            </p>

            <div className="hero-buttons">
              <Link to="/explore" className="primary-btn">
                Start Exploring <ArrowRight size={18} />
              </Link>

              <a href="#categories" className="secondary-btn">
                Discover Categories
              </a>
            </div>

          </div>
        </div>
      </header>

      <section className="search-section">
        <div className="search-box">
          <Search size={22} />

          <input
            type="text"
            placeholder="Search monuments, festivals, traditions..."
          />

          <Link to="/explore">
            <button>Search</button>
          </Link>
        </div>
      </section>

      <section className="categories-section" id="categories">
        <div className="section-heading">
          <span className="section-tag">EXPLORE & LEARN</span>
          <h2>Explore Our Heritage</h2>
          <p>
            Discover the many dimensions of India's incredible culture.
          </p>
        </div>

        <div className="category-grid">
          {categories.map((category) => {
            const Icon = category.icon

            return (
              <div className="category-card" key={category.name}>
                <div className="category-icon">
                  <Icon size={30} />
                </div>

                <h3>{category.name}</h3>
                <p>{category.count}</p>

                <Link to="/explore">
                  Explore <ArrowRight size={15} />
                </Link>
              </div>
            )
          })}
        </div>
      </section>

      <section className="heritage-section" id="explore">
        <div className="section-heading">
          <span className="section-tag">INCREDIBLE INDIA</span>
          <h2>Featured Heritage</h2>
          <p>
            Discover some of India's remarkable cultural treasures.
          </p>
        </div>

        <div className="heritage-grid">
          {heritageSites.map((site) => (
            <article className="heritage-card" key={site.name}>
              <div className="heritage-image">
                <img src={site.image} alt={site.name} />
                <span>{site.category}</span>
              </div>

              <div className="heritage-info">
                <h3>{site.name}</h3>

                <p>
                  <MapPin size={15} />
                  {site.location}
                </p>

                <Link to="/explore">
                  Discover More <ArrowRight size={16} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="about-section" id="about">
        <div className="about-icon">
          <Globe size={45} />
        </div>

        <div>
          <span className="section-tag">OUR PURPOSE</span>
          <h2>Preserving Heritage Through Learning</h2>

          <p>
            Heritage Learning Hub brings India's cultural and historical
            knowledge together in one place. Learn, explore and celebrate
            the traditions that make our country unique.
          </p>
        </div>
      </section>

      <footer className="footer">
        <Link to="/" className="brand footer-brand">
          🏛️ Heritage<span className="brand-highlight">Hub</span>
        </Link>

        <p>Discover. Learn. Preserve.</p>

        <p>© 2026 Heritage Learning Hub. All rights reserved.</p>
      </footer>

    </div>
  )
}

// Main App
function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>

          <Route path="/" element={<Home />} />

          <Route
            path="/explore"
            element={<HeritageExplorer />}
          />

          <Route
            path="/heritage/:id"
            element={<HeritageDetails />}
          />

          <Route
            path="/register"
            element={<Register />}
          />

          <Route
            path="/login"
            element={<Login />}
          />

          {/* Student Dashboard */}
          <Route
            path="/student-dashboard"
            element={
              <ProtectedRoute requiredRole="student">
                <StudentDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/quiz"
            element={<Quiz />}
          />

          {/* Admin Dashboard */}
          <Route
            path="/admin-dashboard"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Unknown routes */}
          <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default App