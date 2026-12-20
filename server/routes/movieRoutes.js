import express from 'express'
import {
  fetchPopularMovies,
  searchMoviesController,
  getTrendingContentController,
  getWebSeriesController,
  getTvShowProvidersController
} from '../controllers/movieController.js'

const router = express.Router()

router.get('/popular', fetchPopularMovies)
router.get('/search', searchMoviesController)
router.get('/trending', getTrendingContentController)
router.get('/web-series', getWebSeriesController)
router.get('/:id/providers', getTvShowProvidersController)

export default router
