
import pool from '../config/db.js'
import { getMovieDetails } from '../services/tmdbService.js'
import { toMovieDto } from '../dtos/movieDto.js'

export const createWatchlist = async (req, res) => {
  try {
    const { name } = req.body

    // 1. Validate watchlist name
    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Watchlist name is required'
      })
    }

    const normalizedName = name.trim()

    if (normalizedName.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Watchlist name cannot exceed 100 characters'
      })
    }

    // 2. Get authenticated user's ID from JWT middleware
    const userId = req.user.id

    // 3. Insert watchlist into PostgreSQL
    const result = await pool.query(
      `INSERT INTO watchlists (user_id, name)
       VALUES ($1, $2)
       RETURNING id, user_id, name, created_at`,
      [userId, normalizedName]
    )

    // 4. Return created watchlist
    return res.status(201).json({
      success: true,
      message: 'Watchlist created successfully',
      watchlist: result.rows[0]
    })

  } catch (error) {
    console.error('Create watchlist error:', error)

    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    })
  }
}


export const getWatchlists = async (req, res) => {
  try {
    const userId = req.user.id

    const result = await pool.query(
      `SELECT
         w.id,
         w.name,
         w.created_at,
         COUNT(wm.id)::INTEGER AS movie_count
       FROM watchlists w
       LEFT JOIN watchlist_movies wm
         ON w.id = wm.watchlist_id
       WHERE w.user_id = $1
       GROUP BY w.id
       ORDER BY w.created_at DESC`,
      [userId]
    )

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      watchlists: result.rows
    })

  } catch (error) {
    console.error('Get watchlists error:', error)

    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    })
  }
}



export const getWatchlistById = async (req, res) => {
  try {
    const { id } = req.params
    const userId = req.user.id

    // 1. Retrieve watchlist and movie IDs from PostgreSQL
    const result = await pool.query(
      `SELECT
         w.id AS watchlist_id,
         w.name AS watchlist_name,
         w.created_at,
         wm.tmdb_movie_id,
         wm.added_at
       FROM watchlists w
       LEFT JOIN watchlist_movies wm
         ON w.id = wm.watchlist_id
       WHERE w.id = $1
         AND w.user_id = $2
       ORDER BY wm.added_at DESC`,
      [id, userId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Watchlist not found'
      })
    }

    // 2. Extract movies from database result
    const movieRows = result.rows.filter(
      row => row.tmdb_movie_id !== null
    )

    // 3. Fetch movie details in parallel
    const movieResults = await Promise.allSettled(
      movieRows.map(row =>
        getMovieDetails(row.tmdb_movie_id)
      )
    )

    // 4. Combine database and TMDB data
   const movies = movieRows.map((row, index) => {
    const movieResult = movieResults[index]

    if (movieResult.status === 'rejected') {
      console.warn('Unable to fetch movie details from TMDB:', {
        movieId: row.tmdb_movie_id,
        category: movieResult.reason.category || 'UNKNOWN_ERROR',
        message: movieResult.reason.message
      })
    }

    return {
      tmdb_movie_id: row.tmdb_movie_id,
      added_at: row.added_at,
      details:
        movieResult.status === 'fulfilled'
          ? toMovieDto(movieResult.value)
          : null
    }
  })

    const watchlist = {
      id: result.rows[0].watchlist_id,
      name: result.rows[0].watchlist_name,
      created_at: result.rows[0].created_at,
      movie_count: movies.length,
      movies
    }

    return res.status(200).json({
      success: true,
      watchlist
    })

  } catch (error) {
    console.error('Get watchlist by ID error:', error)

    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    })
  }
}



export const addMovieToWatchlist = async (req, res) => {
  try {
    const { id: watchlistId } = req.params
    const { tmdbMovieId } = req.body
    const userId = req.user.id

    // 1. Validate TMDB movie ID
    const movieId = Number(tmdbMovieId)

    if (
      !Number.isSafeInteger(movieId) ||
      movieId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'A valid TMDB movie ID is required'
      })
    }

    // 2. Verify watchlist ownership and insert movie
    const result = await pool.query(
      `INSERT INTO watchlist_movies
         (watchlist_id, tmdb_movie_id)
       SELECT w.id, $3
       FROM watchlists w
       WHERE w.id = $1
         AND w.user_id = $2
       RETURNING id, watchlist_id, tmdb_movie_id, added_at`,
      [watchlistId, userId, movieId]
    )

    // 3. Check whether the watchlist belongs to user
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Watchlist not found'
      })
    }

    return res.status(201).json({
      success: true,
      message: 'Movie added to watchlist successfully',
      movie: result.rows[0]
    })

  } catch (error) {
    console.error('Add movie to watchlist error:', error)

    // 4. Handle duplicate movie
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'Movie already exists in this watchlist'
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    })
  }
}


export const removeMovieFromWatchlist = async (req, res) => {
  try {
    const { id: watchlistId, movieId } = req.params
    const userId = req.user.id

    // 1. Validate TMDB movie ID
    const parsedMovieId = Number(movieId)

    if (
      !Number.isSafeInteger(parsedMovieId) ||
      parsedMovieId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'A valid TMDB movie ID is required'
      })
    }

    // 2. Delete only if the user owns the watchlist
    const result = await pool.query(
      `DELETE FROM watchlist_movies wm
       USING watchlists w
       WHERE wm.watchlist_id = w.id
         AND w.id = $1
         AND w.user_id = $2
         AND wm.tmdb_movie_id = $3
       RETURNING wm.id, wm.tmdb_movie_id`,
      [watchlistId, userId, parsedMovieId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Movie or watchlist not found'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Movie removed from watchlist successfully',
      movie: result.rows[0]
    })

  } catch (error) {
    console.error('Remove movie error:', error)

    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    })
  }
}


export const renameWatchlist = async (req, res) => {
  try {
    const { id } = req.params
    const { name } = req.body
    const userId = req.user.id

    // 1. Validate watchlist name
    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Watchlist name is required'
      })
    }

    const normalizedName = name.trim()

    if (normalizedName.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Watchlist name cannot exceed 100 characters'
      })
    }

    // 2. Update only the authenticated user's watchlist
    const result = await pool.query(
      `UPDATE watchlists
       SET name = $1
       WHERE id = $2 AND user_id = $3
       RETURNING id, name, created_at`,
      [normalizedName, id, userId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Watchlist not found'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Watchlist renamed successfully',
      watchlist: result.rows[0]
    })

  } catch (error) {
    console.error('Rename watchlist error:', error)

    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    })
  }
}


export const deleteWatchlist = async (req, res) => {
  try {
    const { id } = req.params
    const userId = req.user.id

    const result = await pool.query(
      `DELETE FROM watchlists
       WHERE id = $1 AND user_id = $2
       RETURNING id, name`,
      [id, userId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Watchlist not found'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Watchlist deleted successfully',
      watchlist: result.rows[0]
    })

  } catch (error) {
    console.error('Delete watchlist error:', error)

    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    })
  }
}
