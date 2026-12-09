
import jwt from 'jsonwebtoken'

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    // Check whether token exists
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token is required'
      })
    }

    const token = authHeader.split(' ')[1]

    // Verify JWT
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    )

    // Attach authenticated user information
    req.user = {
      id: decoded.sub
    }

    next()

  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Authentication token has expired'
      })
    }

    return res.status(401).json({
      success: false,
      message: 'Invalid authentication token'
    })
  }
}

export default authMiddleware
