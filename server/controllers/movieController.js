import { getPopularMovies, searchMovies } from '../services/tmdbService.js'
import { toSearchMovieDto } from '../dtos/movieDto.js'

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


export const searchMoviesController = async (req, res) => {
  try {
    const query = req.query.query?.trim()
    const page = Number(req.query.page) || 1

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      })
    }

    if (query.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Search query cannot exceed 100 characters'
      })
    }

    if (!Number.isInteger(page) || page < 1 || page > 500) {
      return res.status(400).json({
        success: false,
        message: 'Page must be an integer between 1 and 500'
      })
    }

    const data = await searchMovies(query, page)

    // Exclude video entries and transform the results
    const results = data.results
      .filter(movie => !movie.video)
      .map(toSearchMovieDto)

    return res.status(200).json({
      success: true,
      results,
      page: data.page,
      totalPages: data.totalPages,
      totalResults: data.totalResults
    })
  } catch (error) {
    console.error('Movie search error:', error.message)

    return res.status(502).json({
      success: false,
      message: 'Unable to search movies right now'
    })
  }
}
