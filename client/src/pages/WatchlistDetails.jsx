
import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  getWatchlistById,
  removeMovieFromWatchlist
} from '../services/watchlistService'
import { Trash2 } from 'lucide-react'
import './WatchlistDetails.css'

function WatchlistDetails({ watchlistId, onBack }) {
  const { token } = useAuth()

  const [watchlist, setWatchlist] = useState(null)
  const [loading, setLoading] = useState(true)
  const [removingMovieId, setRemovingMovieId] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchWatchlist = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getWatchlistById(watchlistId, token)
        setWatchlist(data.watchlist)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    if (watchlistId && token) {
      fetchWatchlist()
    }
  }, [watchlistId, token])

  const handleRemoveMovie = async (tmdbMovieId) => {
    try {
      setRemovingMovieId(tmdbMovieId)
      setError('')

      await removeMovieFromWatchlist(
        watchlistId,
        tmdbMovieId,
        token
      )

      setWatchlist((current) => ({
        ...current,
        movies: current.movies.filter(
          (item) => item.tmdb_movie_id !== tmdbMovieId
        ),
        movie_count: Math.max(0, current.movie_count - 1)
      }))
    } catch (err) {
      setError(err.message)
    } finally {
      setRemovingMovieId(null)
    }
  }

  if (loading) {
    return <div className="watchlist-details-status">Loading movies...</div>
  }

  if (error && !watchlist) {
    return (
      <div className="watchlist-details-status">
        <p>{error}</p>
        <button onClick={onBack}>Back to Watchlists</button>
      </div>
    )
  }

  if (!watchlist) return null

  return (
    <section className="watchlist-details-page">
      <button className="back-button" onClick={onBack}>
        ← Back to Watchlists
      </button>

      <h1>{watchlist.name}</h1>

      <p className="watchlist-details-subtitle">
        {watchlist.movie_count} movies in this watchlist
      </p>

      {error && <p className="watchlist-error">{error}</p>}

      {!watchlist.movies?.length ? (
        <p className="watchlist-empty">
          No movies added to this watchlist yet.
        </p>
      ) : (
        <div className="watchlist-movies-grid">
          {watchlist.movies.map((item) => {
            const movie = item.details

            return (
              <article
                className="saved-movie-card"
                key={item.tmdb_movie_id}
              >
                {movie?.posterPath ? (
                  <img
                    src={`https://image.tmdb.org/t/p/w500${movie.posterPath}`}
                    alt={movie.title}
                  />
                ) : (
                  <div className="movie-poster-placeholder">
                    {movie ? 'No poster available' : 'Movie details unavailable'}
                  </div>
                )}

                <div className="saved-movie-info">
                  <h3>{movie?.title || `TMDB ID: ${item.tmdb_movie_id}`}</h3>

                  {movie && (
                    <>
                      <p>
                        ⭐ {movie.rating?.toFixed(1) ?? 'N/A'}
                      </p>

                      <p>
                        {movie.releaseDate || 'Release date unavailable'}
                      </p>
                    </>
                  )}

                  <button
                    className="remove-movie-button"
                    onClick={() => handleRemoveMovie(item.tmdb_movie_id)}
                    disabled={removingMovieId === item.tmdb_movie_id}
                  >
                    <Trash2 size={16} />
                    {removingMovieId === item.tmdb_movie_id
                      ? 'Removing...'
                      : 'Remove'}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default WatchlistDetails
