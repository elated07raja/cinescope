import { getPopularMovies } from '../services/tmdbService.js'

export const fetchPopularMovies = async (req, res) => {
  try {
    const movies = await getPopularMovies()

    res.status(200).json({
      success: true,
      count: movies.length,
      data: movies
    })
  } catch (error) {
    console.error('TMDB Error:', error.response?.data || error.message)

    res.status(500).json({
      success: false,
      message: 'Failed to fetch popular movies'
    })
  }
}