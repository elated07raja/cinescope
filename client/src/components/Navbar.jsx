

import { Search, Bell, UserRound, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

function Navbar({
  onShowHome,
  onShowWatchlists,
  searchQuery,
  onSearchChange
}) {
  const { user, logout } = useAuth()

  return (
    <nav className="navbar">
      <div className="nav-logo">
        CINE<span>SCOPE</span>
      </div>

      <div className="nav-links">
        <button className="nav-watchlist-link" onClick={onShowHome}>
          Home
        </button>

        <a href="#trending">Trending</a>
        <a href="#movies">Movies</a>

        <button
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

        <Bell size={20} />

        <div className="nav-user">
          <UserRound size={22} />
          <span>{user?.name || 'User'}</span>

          <button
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
