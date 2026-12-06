
import { Play, Info, Star } from 'lucide-react'

function Hero({ movie, onMoreInfo }) {
  if (!movie) return null

  const backdropUrl = movie.backdrop_path
    ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}`
    : null

  const releaseYear = movie.release_date
    ? movie.release_date.substring(0, 4)
    : 'Year unavailable'

  const hasRating =
    movie.vote_average !== null &&
    movie.vote_average !== undefined &&
    Number.isFinite(Number(movie.vote_average))

  return (
    <section
      className="hero"
      style={{
        backgroundImage: backdropUrl
          ? `linear-gradient(
              90deg,
              rgba(0, 0, 0, 0.95) 0%,
              rgba(0, 0, 0, 0.65) 45%,
              rgba(0, 0, 0, 0.15) 100%
            ), url("${backdropUrl}")`
          : 'linear-gradient(90deg, #111, #292044)'
      }}
    >
      <div className="hero-content">

        <span className="hero-tag">
          CINESCOPE ORIGINAL DISCOVERY
        </span>

        <h1>{movie.title || movie.name}</h1>

        <div className="hero-meta">
          {hasRating && (
            <span className="rating">
              <Star size={17} fill="currentColor" />
              {Number(movie.vote_average).toFixed(1)}/10
            </span>
          )}

          <span>{releaseYear}</span>

          {movie.original_language && (
            <span className="movie-language">
              {movie.original_language.toUpperCase()}
            </span>
          )}
        </div>

        <p className="hero-description">
          {movie.overview ||
            'Discover more about this movie on CineScope.'}
        </p>

        <div className="hero-buttons">
          <button className="hero-btn primary">
            <Play size={18} fill="currentColor" />
            Explore
          </button>

          <button
            className="hero-btn secondary"
            onClick={onMoreInfo}
          >
            <Info size={18} />
            More Info
          </button>
        </div>

      </div>
    </section>
  )
}

export default Hero
