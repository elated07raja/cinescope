
import express from 'express'
import authMiddleware from '../middleware/authMiddleware.js'
import { createWatchlist, getWatchlists } from '../controllers/watchlistController.js'

const router = express.Router()

// Protect all watchlist routes
router.use(authMiddleware)

// Create a new watchlist
router.post('/', createWatchlist)

router.get('/', getWatchlists)

export default router
