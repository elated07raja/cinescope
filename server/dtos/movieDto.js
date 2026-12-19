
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


export const toSearchMovieDto = (movie) => ({
  id: movie.id,
  title: movie.title,
  overview: movie.overview,
  poster_path: movie.poster_path,
  backdrop_path: movie.backdrop_path,
  vote_average: movie.vote_average,
  release_date: movie.release_date,
  original_language: movie.original_language
})
