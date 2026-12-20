
import { Search, UserRound, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

function Navbar({
  onShowHome,
  onShowTrending,
  onShowWebSeries,
  onShowWatchlists,
  searchQuery,
  onSearchChange
}) {
  const { user, logout } = useAuth()

  return (
    <nav className="navbar">
      <button
        type="button"
        className="nav-logo"
        onClick={onShowHome}
        aria-label="CineScope Home"
      >
        CINE<span>SCOPE</span>
      </button>

      <div className="nav-links">
        <button
          type="button"
          className="nav-watchlist-link"
          onClick={onShowHome}
        >
          Home
        </button>

        <button
          type="button"
          className="nav-watchlist-link"
          onClick={onShowTrending}
        >
          Trending
        </button>

        <button
          type="button"
          className="nav-watchlist-link"
          onClick={onShowWebSeries}
        >
          Web Series
        </button>

        <button
          type="button"
          className="nav-watchlist-link"
          onClick={onShowWatchlists}
        >
          My Watchlist
        </button>
      </div>

      <div className="nav-actions">
        <div className="nav-search">
          <Search size={19} />

          <input
            type="search"
            placeholder="Search movies..."
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            aria-label="Search movies"
          />
        </div>

        <div className="nav-user">
          <UserRound size={22} />
          <span>{user?.name || 'User'}</span>

          <button
            type="button"
            className="logout-button"
            onClick={logout}
            title="Logout"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
