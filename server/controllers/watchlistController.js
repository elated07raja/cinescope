
import pool from '../config/db.js'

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

