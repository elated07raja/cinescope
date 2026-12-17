
import { useEffect, useState } from 'react'
import {
  X,
  Star,
  Calendar,
  Languages,
  Plus
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import {
  getWatchlists,
  addMovieToWatchlist
} from '../services/watchlistService'

function MovieModal({ movie, onClose }) {
  const { token } = useAuth()

  const [watchlists, setWatchlists] = useState([])
  const [selectedWatchlist, setSelectedWatchlist] = useState('')
  const [loadingWatchlists, setLoadingWatchlists] = useState(false)
  const [adding, setAdding] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!movie || !token) return

    const fetchWatchlists = async () => {
      try {
        setLoadingWatchlists(true)
        setError('')

        const data = await getWatchlists(token)
        setWatchlists(data.watchlists || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoadingWatchlists(false)
      }
    }

    fetchWatchlists()
  }, [movie, token])

  if (!movie) return null

  const posterUrl = movie.poster_path
    ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
    : null

  const backdropUrl = movie.backdrop_path
    ? `https://image.tmdb.org/t/p/w1280${movie.backdrop_path}`
    : null

  const releaseDate = movie.release_date || movie.first_air_date

  const rating =
    movie.vote_average != null
      ? Number(movie.vote_average).toFixed(1)
      : 'Not rated'

  const handleAddToWatchlist = async () => {
    if (!selectedWatchlist) {
      setError('Please select a watchlist.')
      return
    }

    try {
      setAdding(true)
      setError('')
      setMessage('')

      await addMovieToWatchlist(
        selectedWatchlist,
        movie.id,
        token
      )

      setMessage('Movie added to your watchlist successfully!')
    } catch (err) {
      setError(err.message)
    } finally {
      setAdding(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="movie-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          className="modal-close"
          onClick={onClose}
          aria-label="Close movie details"
        >
          <X size={22} />
        </button>

        {backdropUrl && (
          <div
            className="modal-backdrop"
            style={{
              backgroundImage: `linear-gradient(to top, #151515, transparent), url("${backdropUrl}")`
            }}
          />
        )}

        <div className="modal-content">
          <div className="modal-poster">
            {posterUrl ? (
              <img src={posterUrl} alt={movie.title || movie.name} />
            ) : (
              <div className="movie-placeholder">
                Poster unavailable
              </div>
            )}
          </div>

          <div className="modal-details">
            <h2>{movie.title || movie.name}</h2>

            <div className="modal-meta">
              <span>
                <Star size={16} fill="currentColor" />
                {rating}
              </span>

              <span>
                <Calendar size={16} />
                {releaseDate || 'Release date unavailable'}
              </span>

              {movie.original_language && (
                <span>
                  <Languages size={16} />
                  {movie.original_language.toUpperCase()}
                </span>
              )}
            </div>

            <h3>Overview</h3>

            <p>
              {movie.overview || 'No overview available.'}
            </p>

            <div className="add-watchlist-section">
              <h3>Add to Watchlist</h3>

              <select
                value={selectedWatchlist}
                onChange={(e) => {
                  setSelectedWatchlist(e.target.value)
                  setMessage('')
                  setError('')
                }}
                disabled={loadingWatchlists || adding}
              >
                <option value="">
                  Select a watchlist
                </option>

                {watchlists.map((list) => (
                  <option key={list.id} value={list.id}>
                    {list.name}
                  </option>
                ))}
              </select>

              <button
                className="add-watchlist-button"
                onClick={handleAddToWatchlist}
                disabled={
                  adding ||
                  loadingWatchlists ||
                  !selectedWatchlist
                }
              >
                <Plus size={18} />
                {adding ? 'Adding...' : 'Add to Watchlist'}
              </button>

              {loadingWatchlists && (
                <p>Loading your watchlists...</p>
              )}

              {!loadingWatchlists && watchlists.length === 0 && !error && (
                <p>Create a watchlist before adding movies.</p>
              )}

              {message && (
                <p className="watchlist-success">{message}</p>
              )}

              {error && (
                <p className="watchlist-error">{error}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MovieModal
