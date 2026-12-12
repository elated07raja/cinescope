import 'dotenv/config'
import { getMovieDetails } from './services/tmdbService.js'

const movieId = 27205

const results = await Promise.allSettled([
  getMovieDetails(movieId),
  getMovieDetails(movieId),
  getMovieDetails(movieId)
])

results.forEach((result, index) => {
  if (result.status === 'fulfilled') {
    console.log(`Request ${index + 1}: ${result.value.title}`)
  } else {
    console.error(
      `Request ${index + 1} failed:`,
      result.reason.message
    )
  }
})