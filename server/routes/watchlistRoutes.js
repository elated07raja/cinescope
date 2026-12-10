
import express from 'express'
import authMiddleware from '../middleware/authMiddleware.js'
import { createWatchlist, getWatchlists, getWatchlistById, addMovieToWatchlist, removeMovieFromWatchlist, renameWatchlist, deleteWatchlist } from '../controllers/watchlistController.js'

const router = express.Router()

// Protect all watchlist routes
router.use(authMiddleware)

// Create a new watchlist
router.post('/', createWatchlist)

router.get('/', getWatchlists)

router.get('/:id', getWatchlistById)

router.patch('/:id', renameWatchlist)

router.post('/:id/movies', addMovieToWatchlist)

router.delete('/:id/movies/:movieId', removeMovieFromWatchlist)

router.delete('/:id', deleteWatchlist)

export default router
