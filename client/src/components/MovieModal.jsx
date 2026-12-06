
import { X, Star, Calendar, Languages } from 'lucide-react'

function MovieModal({ movie, onClose }) {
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
          </div>
        </div>
      </div>
    </div>
  )
}

export default MovieModal
