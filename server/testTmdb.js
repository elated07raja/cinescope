import 'dotenv/config'
import { getMovieDetails } from './services/tmdbService.js'

const testMovieDetails = async () => {
  try {
    const movie = await getMovieDetails(27205)

    console.log({
      id: movie.id,
      title: movie.title,
      rating: movie.vote_average,
      releaseDate: movie.release_date,
      genres: movie.genres.map(genre => genre.name)
    })

  } catch (error) {
    console.error('Test failed:', error.message)
  }
}

testMovieDetails()