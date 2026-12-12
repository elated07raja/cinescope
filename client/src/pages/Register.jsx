
import { useState } from 'react'
import { registerUser } from '../services/authService'
import './Register.css'

function Register({ onSwitchToLogin }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)

    try {
      const data = await registerUser({
        name: name.trim(),
        email: email.trim(),
        password
      })

      if (data.success) {
        setSuccess('Account created successfully! You can now sign in.')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="register-container">
      <form className="register-form" onSubmit={handleSubmit}>
        <h2>Create Account</h2>

        <p>Join CineScope and manage your movie watchlists.</p>

        <input
          type="text"
          placeholder="Full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={100}
        />

        <input
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Confirm password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />

        {error && <p className="register-error">{error}</p>}

        {success && (
          <p className="register-success">{success}</p>
        )}

        {success ? (
          <button type="button" onClick={onSwitchToLogin}>
            Go to Sign In
          </button>
        ) : (
          <button type="submit" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        )}

        <div className="register-footer">
          Already have an account?{' '}
          <button
            type="button"
            className="register-link"
            onClick={onSwitchToLogin}
          >
            Sign In
          </button>
        </div>
      </form>
    </div>
  )
}

export default Register
