
import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getWatchlistById } from '../services/watchlistService'
import './WatchlistDetails.css'

function WatchlistDetails({ watchlistId, onBack }) {
  const { token } = useAuth()

  const [watchlist, setWatchlist] = useState(null)
  const [loading, setLoading] = useState(true)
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

  if (loading) {
    return <div className="watchlist-details-status">Loading movies...</div>
  }

  if (error) {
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

      {!watchlist.movies?.length ? (
        <p className="watchlist-empty">
          No movies added to this watchlist yet.
        </p>
      ) : (
        <div className="watchlist-movies-grid">
          {watchlist.movies.map((item) => {
            const movie = item.details

            if (!movie) {
              return (
                <article
                  className="saved-movie-card"
                  key={item.tmdb_movie_id}
                >
                  <p>Movie details unavailable</p>
                  <small>TMDB ID: {item.tmdb_movie_id}</small>
                </article>
              )
            }

            return (
              <article
                className="saved-movie-card"
                key={item.tmdb_movie_id}
              >
                {movie.posterPath ? (
                  <img
                    src={`https://image.tmdb.org/t/p/w500${movie.posterPath}`}
                    alt={movie.title}
                  />
                ) : (
                  <div className="movie-poster-placeholder">
                    No poster available
                  </div>
                )}

                <div className="saved-movie-info">
                  <h3>{movie.title}</h3>

                  <p>
                    ⭐ {movie.rating?.toFixed(1) ?? 'N/A'}
                  </p>

                  <p>
                    {movie.releaseDate || 'Release date unavailable'}
                  </p>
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
