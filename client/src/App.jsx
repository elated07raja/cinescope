import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import MovieRow from './components/MovieRow'
import MovieModal from './components/MovieModal'
import Login from './pages/Login'
import Register from './pages/Register'
import Watchlists from './pages/Watchlists.jsx'
import WatchlistDetails from './pages/WatchlistDetails'
import { useAuth } from './context/AuthContext'
import { getPopularMovies } from './services/movieservice.js'
import './App.css'

function App() {
  const { isAuthenticated } = useAuth()

  const [authView, setAuthView] = useState('login')
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedMovie, setSelectedMovie] = useState(null)
  const [currentPage, setCurrentPage] = useState('home')
  const [selectedWatchlistId, setSelectedWatchlistId] = useState(null)

  useEffect(() => {
    if (!isAuthenticated) return

    const fetchMovies = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getPopularMovies()
        setMovies(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchMovies()
  }, [isAuthenticated])

  if (!isAuthenticated) {
    if (authView === 'register') {
      return (
        <Register
          onSwitchToLogin={() => setAuthView('login')}
        />
      )
    }

    return (
      <Login
        onSwitchToRegister={() => setAuthView('register')}
      />
    )
  }

  if (loading) {
    return <div className="status-message">Loading CineScope...</div>
  }

  if (error) {
    return <div className="status-message">{error}</div>
  }

  if (!movies.length) {
    return <div className="status-message">No movies available.</div>
  }


  return (
    <>
      <Navbar
        onShowHome={() => setCurrentPage('home')}
        onShowWatchlists={() => {
          setSelectedWatchlistId(null)
          setCurrentPage('watchlists')
        }}
      />

      {currentPage === 'watchlists' ? (
        selectedWatchlistId ? (
          <WatchlistDetails
            watchlistId={selectedWatchlistId}
            onBack={() => setSelectedWatchlistId(null)}
          />
        ) : (
          <Watchlists
            onOpenWatchlist={setSelectedWatchlistId}
          />
        )
      ) : (
        <>
          <Hero
            movie={movies[0]}
            onMoreInfo={() => setSelectedMovie(movies[0])}
          />

          <MovieRow
            title="Popular Movies"
            movies={movies}
            onMovieClick={setSelectedMovie}
          />

          <MovieModal
            movie={selectedMovie}
            onClose={() => setSelectedMovie(null)}
          />
        </>
      )}
    </>
  )
}

export default App
