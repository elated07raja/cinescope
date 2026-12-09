
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import movieRoutes from './routes/movieRoutes.js'
import authRoutes from './routes/authRoutes.js'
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
app.use('/api/movies', movieRoutes)

app.use('/api/auth', authRoutes)

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
