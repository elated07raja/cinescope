
import express from 'express'
import authMiddleware from '../middleware/authMiddleware.js'
import { createWatchlist, getWatchlists, getWatchlistById, addMovieToWatchlist, removeMovieFromWatchlist, renameWatchlist, deleteWatchlist } from '../controllers/watchlistController.js'

const router = express.Router()

// Protect all watchlist routes
router.use(authMiddleware)


router.param('id', (req, res, next, id) => {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

  if (!uuidRegex.test(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid watchlist ID format'
    })
  }

  next()
})


// Create a new watchlist
router.post('/', createWatchlist)

router.get('/', getWatchlists)

router.get('/:id', getWatchlistById)

router.patch('/:id', renameWatchlist)

router.post('/:id/movies', addMovieToWatchlist)

router.delete('/:id/movies/:movieId', removeMovieFromWatchlist)

router.delete('/:id', deleteWatchlist)

export default router
