
export const toMovieDto = (movie) => ({
  id: movie.id,
  title: movie.title,
  overview: movie.overview,
  posterPath: movie.poster_path,
  backdropPath: movie.backdrop_path,
  rating: movie.vote_average,
  releaseDate: movie.release_date,
  runtime: movie.runtime,
  genres: (movie.genres ?? []).map((genre) => genre.name)
})
