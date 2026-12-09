
import bcrypt from 'bcrypt'
import pool from '../config/db.js'

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body

    // 1. Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email and password are required'
      })
    }

    // 2. Normalize and validate input
    const normalizedName = name.trim()
    const normalizedEmail = email.trim().toLowerCase()

    if (!normalizedName || normalizedName.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Name must be between 1 and 100 characters'
      })
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      })
    }

    if (typeof password !== 'string' || password.length < 8 || password.length > 72) {
      return res.status(400).json({
        success: false,
        message: 'Password must be between 8 and 72 characters'
      })
    }

    // 3. Check whether the email already exists
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE LOWER(email) = $1',
      [normalizedEmail]
    )

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Email is already registered'
      })
    }

    // 4. Hash the password
    const passwordHash = await bcrypt.hash(password, 12)

    // 5. Save the user
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, created_at`,
      [normalizedName, normalizedEmail, passwordHash]
    )

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: result.rows[0]
    })

  } catch (error) {
    console.error('Registration error:', error)

    // PostgreSQL unique constraint violation
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'Email is already registered'
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    })
  }
}
