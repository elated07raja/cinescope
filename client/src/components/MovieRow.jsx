
function MovieRow({ title, movies = [], onMovieClick }) {
  return (
    <section className="movie-row">

      <h2>{title}</h2>

      <div className="movie-list">

        {movies.map((movie) => {
          const posterUrl = movie.poster_path
            ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
            : null

          return (
            <div className="movie-card" key={movie.id}>

              {posterUrl ? (
                <img
                  src={posterUrl}
                  alt={movie.title || movie.name}
                  loading="lazy"
                />
              ) : (
                <div className="movie-placeholder">
                  Poster unavailable
                </div>
              )}

              <div
                className="movie-card"
                key={movie.id}
                onClick={() => onMovieClick(movie)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    onMovieClick(movie)
                  }
                }}
              >
                <h3>{movie.title || movie.name}</h3>

                <span>
                  {movie.vote_average != null
                    ? `⭐ ${Number(movie.vote_average).toFixed(1)}`
                    : 'Not rated'}
                </span>
              </div>

            </div>
          )
        })}

      </div>

    </section>
  )
}

export default MovieRow
