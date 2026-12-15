
import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getWatchlists, createWatchlist, deleteWatchlist } from '../services/watchlistService'
import './Watchlists.css'

function Watchlists({onOpenWatchlist}) {
  const { token } = useAuth()

  const [watchlists, setWatchlists] = useState([])
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [creating, setCreating] = useState(false)

  const fetchWatchlists = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await getWatchlists(token)
      setWatchlists(data.watchlists || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchWatchlists()
  }, [token])

  const handleCreate = async (e) => {
    e.preventDefault()

    if (!name.trim()) return

    try {
      setCreating(true)
      setError('')
      await createWatchlist(name.trim(), token)
      setName('')
      await fetchWatchlists()
    } catch (err) {
      setError(err.message)
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = async (id) => {
    const confirmed = window.confirm('Delete this watchlist?')
    if (!confirmed) return

    try {
      setError('')
      await deleteWatchlist(id, token)
      setWatchlists(current => current.filter(list => list.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  if (loading) return <div className="watchlist-status">Loading watchlists...</div>

  return (
    <section className="watchlists-page">
      <h1>My Watchlists</h1>
      <p className="watchlists-subtitle">
        Organize the movies you love.
      </p>

      {error && <p className="watchlist-error">{error}</p>}

      <form className="create-watchlist-form" onSubmit={handleCreate}>
        <input
          type="text"
          placeholder="Enter watchlist name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={100}
        />
        <button type="submit" disabled={creating || !name.trim()}>
          {creating ? 'Creating...' : 'Create Watchlist'}
        </button>
      </form>

      {watchlists.length === 0 ? (
        <p className="watchlist-empty">
          You haven't created any watchlists yet.
        </p>
      ) : (
        <div className="watchlists-grid">
          {watchlists.map(list => (
            <article
              className="watchlist-card"
              key={list.id}
              onClick={() => onOpenWatchlist(list.id)}
            >
              <h2>{list.name}</h2>
              <p>{list.movie_count} movies</p>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleDelete(list.id)
                }}
              >
                Delete
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default Watchlists
