import express from 'express'
import {
  fetchPopularMovies,
  searchMoviesController
} from '../controllers/movieController.js'

const router = express.Router()

router.get('/popular', fetchPopularMovies)
router.get('/search', searchMoviesController)

export default router
