import { getPopularMovies, searchMovies, getTrendingContent,getWebSeries, getTvShowProviders } from '../services/tmdbService.js'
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


export const getTrendingContentController = async (req, res) => {
  try {
    const results = await getTrendingContent()

    const formattedResults = results.map((item) => ({
      id: item.id,
      media_type: item.media_type,
      title: item.title || item.name,
      overview: item.overview,
      poster_path: item.poster_path,
      backdrop_path: item.backdrop_path,
      vote_average: item.vote_average,
      release_date: item.release_date || item.first_air_date,
      original_language: item.original_language
    }))

    res.status(200).json({
      success: true,
      results: formattedResults
    })
  } catch (error) {
    console.error('Trending content error:', error.message)

    res.status(502).json({
      success: false,
      message: 'Unable to fetch trending content'
    })
  }
}


export const getWebSeriesController = async (req, res) => {
  try {
    const data = await getWebSeries()

    const formattedResults = data.results.map((show) => ({
      id: show.id,
      media_type: 'tv',
      title: show.name,
      overview: show.overview,
      poster_path: show.poster_path,
      backdrop_path: show.backdrop_path,
      vote_average: show.vote_average,
      release_date: show.first_air_date,
      original_language: show.original_language
    }))

    res.status(200).json({
      success: true,
      results: formattedResults,
      providers: data.providers
    })
  } catch (error) {
    console.error('Web series error:', error.message)

    res.status(502).json({
      success: false,
      message: 'Unable to fetch web series'
    })
  }
}


export const getTvShowProvidersController = async (req, res) => {
  try {
    const { id } = req.params

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid TV show ID'
      })
    }

    const data = await getTvShowProviders(id)

    const selectedProviders = data.providers.filter((provider) => {
      const name = provider.provider_name.toLowerCase()

      return (
        name.includes('netflix') ||
        name.includes('amazon prime video') ||
        name === 'prime video' ||
        name.includes('jiohotstar') ||
        name === 'hotstar'
      )
    })

    return res.status(200).json({
      success: true,
      providers: selectedProviders.map((provider) => ({
        id: provider.provider_id,
        name: provider.provider_name,
        logoPath: provider.logo_path
      })),
      link: data.link
    })
  } catch (error) {
    console.error('TV provider lookup error:', error.message)

    return res.status(502).json({
      success: false,
      message: 'Unable to fetch streaming providers'
    })
  }
}
