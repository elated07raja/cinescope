import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import movieRoutes from './routes/movieRoutes.js'

dotenv.config()

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// Health check API
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'CineScope API is running!'
  })
})


const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})

app.use('/api/movies', movieRoutes)