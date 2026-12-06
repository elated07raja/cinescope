import express from 'express'
import { fetchPopularMovies } from '../controllers/movieController.js'

const router = express.Router()

router.get('/popular', fetchPopularMovies)

export default router