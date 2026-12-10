
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import movieRoutes from './routes/movieRoutes.js'
import authRoutes from './routes/authRoutes.js'
import watchlistRoutes from './routes/watchlistRoutes.js'
import authMiddleware from './middleware/authMiddleware.js'
import pool from './config/db.js'


dotenv.config()

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// API health check with PostgreSQL connectivity
app.get('/api/health', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()')

    res.status(200).json({
      success: true,
      message: 'CineScope API and database are running!',
      database: 'connected',
      timestamp: result.rows[0].now
    })
  } catch (error) {
    console.error('Database health check failed:', error.message)

    res.status(503).json({
      success: false,
      message: 'Database connection failed',
      database: 'disconnected'
    })
  }
})

// Movie routes


app.use('/api/auth', authRoutes)
app.use('/api/movies', movieRoutes)
app.use('/api/watchlists', watchlistRoutes)
app.get('/api/auth/profile', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, created_at
       FROM users
       WHERE id = $1`,
      [req.user.id]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    return res.status(200).json({
      success: true,
      user: result.rows[0]
    })
  } catch (error) {
    console.error('Profile error:', error)

    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    })
  }
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
