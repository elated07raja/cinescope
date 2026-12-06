
import { Search, Bell, UserRound } from 'lucide-react'

function Navbar() {
  return (
    <nav className="navbar">
      <div className="nav-logo">CINE<span>SCOPE</span></div>

      <div className="nav-links">
        <a href="#home">Home</a>
        <a href="#trending">Trending</a>
        <a href="#movies">Movies</a>
        <a href="#watchlist">My Watchlist</a>
      </div>

      <div className="nav-actions">
        <Search size={20} />
        <Bell size={20} />
        <UserRound size={22} />
      </div>
    </nav>
  )
}

export default Navbar
