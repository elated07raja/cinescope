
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
import { searchMovies } from './services/searchService.js'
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

  // Search state
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchError, setSearchError] = useState('')

  // Fetch popular movies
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

  // Search movies with debounce
  useEffect(() => {
    const query = searchQuery.trim()

    if (!query) {
      setSearchResults([])
      setSearchLoading(false)
      setSearchError('')
      return
    }

    let cancelled = false

    const timeoutId = setTimeout(async () => {
      try {
        setSearchLoading(true)
        setSearchError('')

        const data = await searchMovies(query)

        if (!cancelled) {
          setSearchResults(data.results || [])
        }
      } catch (err) {
        if (!cancelled) {
          setSearchError(err.message)
          setSearchResults([])
        }
      } finally {
        if (!cancelled) {
          setSearchLoading(false)
        }
      }
    }, 400)

    return () => {
      cancelled = true
      clearTimeout(timeoutId)
    }
  }, [searchQuery])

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

  const handleSearchChange = (value) => {
    setSearchQuery(value)
    setCurrentPage('home')
    setSelectedMovie(null)

    if (value.trim()) {
      setSearchLoading(true)
      setSearchResults([])
    } else {
      setSearchLoading(false)
      setSearchResults([])
      setSearchError('')
    }
  }

  const handleShowHome = () => {
    setCurrentPage('home')
    setSelectedWatchlistId(null)
  }

  const handleShowWatchlists = () => {
    setSearchQuery('')
    setSearchResults([])
    setSelectedMovie(null)
    setSelectedWatchlistId(null)
    setCurrentPage('watchlists')
  }

  return (
    <>
      <Navbar
        onShowHome={handleShowHome}
        onShowWatchlists={handleShowWatchlists}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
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
          {searchQuery.trim() ? (
            <section className="search-results-page">
              <h1>
                Search results for "{searchQuery.trim()}"
              </h1>

              {searchLoading && (
                <p>Searching movies...</p>
              )}

              {searchError && (
                <p className="search-error">{searchError}</p>
              )}

              {!searchLoading &&
                !searchError &&
                searchResults.length === 0 && (
                  <p>No movies found.</p>
                )}

              <div className="search-results-grid">
                {searchResults.map((movie) => (
                  <button
                    type="button"
                    className="search-result-card"
                    key={movie.id}
                    onClick={() => setSelectedMovie(movie)}
                  >
                    {movie.poster_path ? (
                      <img
                        src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                        alt={movie.title}
                      />
                    ) : (
                      <div className="search-result-placeholder">
                        No poster available
                      </div>
                    )}

                    <div className="search-result-info">
                      <h3>{movie.title}</h3>

                      <p>
                        {movie.release_date
                          ? movie.release_date.slice(0, 4)
                          : 'Year unavailable'}
                      </p>

                      <p>
                        Rating: {Number(
                          movie.vote_average || 0
                        ).toFixed(1)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </section>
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
            </>
          )}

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
