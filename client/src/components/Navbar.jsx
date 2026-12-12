
import { Search, Bell, UserRound, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

function Navbar() {
  const { user, logout } = useAuth()

  return (
    <nav className="navbar">
      <div className="nav-logo">
        CINE<span>SCOPE</span>
      </div>

      <div className="nav-links">
        <a href="#home">Home</a>
        <a href="#trending">Trending</a>
        <a href="#movies">Movies</a>
        <a href="#watchlist">My Watchlist</a>
      </div>

      <div className="nav-actions">
        <Search size={20} />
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
