import { useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import MovieRow from "./components/MovieRow";
import MovieModal from "./components/MovieModal";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Watchlists from "./pages/Watchlists.jsx";
import WatchlistDetails from "./pages/WatchlistDetails";
import { useAuth } from "./context/AuthContext";
import { getPopularMovies } from "./services/movieservice.js";
import { searchMovies } from "./services/searchService.js";
import {
  getTrendingContent,
  getWebSeries,
  getTvShowProviders,
} from "./services/discoveryService.js";
import "./App.css";

function App() {
  const { isAuthenticated } = useAuth();

  const [authView, setAuthView] = useState("login");
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedMovie, setSelectedMovie] = useState(null);
  const [selectedTvShow, setSelectedTvShow] = useState(null);

  const [currentPage, setCurrentPage] = useState("home");
  const [selectedWatchlistId, setSelectedWatchlistId] = useState(null);

  const [discoveryResults, setDiscoveryResults] = useState([]);
  const [discoveryProviders, setDiscoveryProviders] = useState([]);
  const [discoveryLoading, setDiscoveryLoading] = useState(false);
  const [discoveryError, setDiscoveryError] = useState("");

  const [tvProviders, setTvProviders] = useState([]);
  const [tvProvidersLoading, setTvProvidersLoading] = useState(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");

  // Fetch popular movies
  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchMovies = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getPopularMovies();
        setMovies(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [isAuthenticated]);

  // Search movies with debounce
  useEffect(() => {
    const query = searchQuery.trim();

    if (!query || currentPage !== "home") {
      setSearchResults([]);
      setSearchLoading(false);
      setSearchError("");
      return;
    }

    let cancelled = false;

    const timeoutId = setTimeout(async () => {
      try {
        setSearchLoading(true);
        setSearchError("");

        const data = await searchMovies(query);

        if (!cancelled) {
          setSearchResults(data.results || []);
        }
      } catch (err) {
        if (!cancelled) {
          setSearchError(err.message);
          setSearchResults([]);
        }
      } finally {
        if (!cancelled) {
          setSearchLoading(false);
        }
      }
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [searchQuery, currentPage]);

  // Fetch Trending or Web Series when the page is opened
  useEffect(() => {
    if (
      !isAuthenticated ||
      (currentPage !== "trending" && currentPage !== "web-series")
    ) {
      return;
    }

    let cancelled = false;

    const fetchDiscoveryContent = async () => {
      try {
        setDiscoveryLoading(true);
        setDiscoveryError("");
        setDiscoveryResults([]);
        setDiscoveryProviders([]);

        const data =
          currentPage === "trending"
            ? await getTrendingContent()
            : await getWebSeries();

        if (!cancelled) {
          setDiscoveryResults(data.results || []);
          setDiscoveryProviders(data.providers || []);
        }
      } catch (err) {
        if (!cancelled) {
          setDiscoveryError(err.message);
        }
      } finally {
        if (!cancelled) {
          setDiscoveryLoading(false);
        }
      }
    };

    fetchDiscoveryContent();

    return () => {
      cancelled = true;
    };
  }, [currentPage, isAuthenticated]);

  useEffect(() => {
    if (!selectedTvShow) {
      setTvProviders([]);
      return;
    }

    let cancelled = false;

    const fetchProviders = async () => {
      try {
        setTvProvidersLoading(true);
        setTvProviders([]);

        const data = await getTvShowProviders(selectedTvShow.id);

        if (!cancelled) {
          setTvProviders(data.providers || []);
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Unable to load TV providers:", err.message);
          setTvProviders([]);
        }
      } finally {
        if (!cancelled) {
          setTvProvidersLoading(false);
        }
      }
    };

    fetchProviders();

    return () => {
      cancelled = true;
    };
  }, [selectedTvShow]);

  const clearOverlays = () => {
    setSelectedMovie(null);
    setSelectedTvShow(null);
  };

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setCurrentPage("home");
    setSelectedWatchlistId(null);
    clearOverlays();

    if (value.trim()) {
      setSearchLoading(true);
      setSearchResults([]);
    } else {
      setSearchLoading(false);
      setSearchResults([]);
      setSearchError("");
    }
  };

  const handleNavigate = (page) => {
    setCurrentPage(page);
    setSearchQuery("");
    setSearchResults([]);
    setSearchError("");
    setSelectedWatchlistId(null);
    clearOverlays();
  };

  const handleShowHome = () => handleNavigate("home");
  const handleShowTrending = () => handleNavigate("trending");
  const handleShowWebSeries = () => handleNavigate("web-series");
  const handleShowWatchlists = () => handleNavigate("watchlists");

  const handleContentClick = (item) => {
    if (item.media_type === "tv") {
      setSelectedTvShow(item);
    } else {
      setSelectedMovie(item);
    }
  };

  const renderContentGrid = (items) => (
    <div className="search-results-grid">
      {items.map((item) => (
        <button
          type="button"
          className="search-result-card"
          key={`${item.media_type}-${item.id}`}
          onClick={() => handleContentClick(item)}
        >
          {item.poster_path ? (
            <img
              src={`https://image.tmdb.org/t/p/w500${item.poster_path}`}
              alt={item.title}
              loading="lazy"
            />
          ) : (
            <div className="search-result-placeholder">No poster available</div>
          )}

          <div className="search-result-info">
            <h3>{item.title}</h3>

            <p>
              {item.media_type === "tv" ? "TV Series" : "Movie"}
              {" · "}
              {item.release_date
                ? item.release_date.slice(0, 4)
                : "Year unavailable"}
            </p>

            <p>Rating: {Number(item.vote_average || 0).toFixed(1)}</p>
          </div>
        </button>
      ))}
    </div>
  );

  if (!isAuthenticated) {
    if (authView === "register") {
      return <Register onSwitchToLogin={() => setAuthView("login")} />;
    }

    return <Login onSwitchToRegister={() => setAuthView("register")} />;
  }

  if (loading) {
    return <div className="status-message">Loading CineScope...</div>;
  }

  if (error) {
    return <div className="status-message">{error}</div>;
  }

  if (!movies.length) {
    return <div className="status-message">No movies available.</div>;
  }

  return (
    <>
      <Navbar
        onShowHome={handleShowHome}
        onShowTrending={handleShowTrending}
        onShowWebSeries={handleShowWebSeries}
        onShowWatchlists={handleShowWatchlists}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
      />

      {currentPage === "watchlists" ? (
        selectedWatchlistId ? (
          <WatchlistDetails
            watchlistId={selectedWatchlistId}
            onBack={() => setSelectedWatchlistId(null)}
          />
        ) : (
          <Watchlists onOpenWatchlist={setSelectedWatchlistId} />
        )
      ) : currentPage === "trending" || currentPage === "web-series" ? (
        <section className="search-results-page">
          <h1>{currentPage === "trending" ? "Trending Now" : "Web Series"}</h1>

          {currentPage === "web-series" && discoveryProviders.length > 0 && (
            <div className="discovery-providers">
              {discoveryProviders.map((provider) => (
                <span className="discovery-provider" key={provider.id}>
                  {provider.logoPath && (
                    <img
                      src={`https://image.tmdb.org/t/p/w45${provider.logoPath}`}
                      alt=""
                    />
                  )}
                  {provider.name}
                </span>
              ))}
            </div>
          )}

          {discoveryLoading && (
            <p>
              Loading{" "}
              {currentPage === "trending" ? "trending content" : "web series"}
              ...
            </p>
          )}

          {discoveryError && <p className="search-error">{discoveryError}</p>}

          {!discoveryLoading &&
            !discoveryError &&
            discoveryResults.length === 0 && (
              <p>No content available right now.</p>
            )}

          {!discoveryLoading && renderContentGrid(discoveryResults)}

          {currentPage === "web-series" && (
            <p className="justwatch-attribution">
              Streaming availability data provided by JustWatch.
            </p>
          )}
        </section>
      ) : (
        <>
          {searchQuery.trim() ? (
            <section className="search-results-page">
              <h1>Search results for "{searchQuery.trim()}"</h1>

              {searchLoading && <p>Searching movies...</p>}

              {searchError && <p className="search-error">{searchError}</p>}

              {!searchLoading && !searchError && searchResults.length === 0 && (
                <p>No movies found.</p>
              )}

              {renderContentGrid(
                searchResults.map((movie) => ({
                  ...movie,
                  media_type: "movie",
                })),
              )}
            </section>
          ) : (
            <>
              <Hero
                movie={movies[0]}
                onMoreInfo={() => setSelectedMovie(movies[0])}
              />

              <MovieRow
                title="Popular Movies"
                movies={movies}
                onMovieClick={setSelectedMovie}
              />
            </>
          )}
        </>
      )}

      <MovieModal
        movie={selectedMovie}
        onClose={() => setSelectedMovie(null)}
      />

      {selectedTvShow && (
        <div
          className="tv-modal-overlay"
          onClick={() => setSelectedTvShow(null)}
        >
          <div
            className="tv-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="tv-modal-close"
              onClick={() => setSelectedTvShow(null)}
              aria-label="Close details"
            >
              ×
            </button>

            {selectedTvShow.backdrop_path && (
              <img
                className="tv-modal-backdrop"
                src={`https://image.tmdb.org/t/p/w1280${selectedTvShow.backdrop_path}`}
                alt={selectedTvShow.title}
              />
            )}

            <div className="tv-modal-content">
              <h2>{selectedTvShow.title}</h2>

              <p className="tv-modal-meta">
                TV Series
                {selectedTvShow.release_date &&
                  ` · ${selectedTvShow.release_date.slice(0, 4)}`}
                {` · Rating: ${Number(selectedTvShow.vote_average || 0).toFixed(
                  1,
                )}`}
              </p>

              <p>{selectedTvShow.overview || "No description available."}</p>

              <div className="tv-streaming-section">
                <h3>Where to Watch in India</h3>

                {tvProvidersLoading ? (
                  <p>Checking streaming availability...</p>
                ) : tvProviders.length > 0 ? (
                  <div className="tv-streaming-providers">
                    {tvProviders.map((provider) => (
                      <div className="tv-streaming-provider" key={provider.id}>
                        <img
                          src={`https://image.tmdb.org/t/p/w92${provider.logoPath}`}
                          alt={provider.name}
                        />
                        <span>{provider.name}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p>
                    Not currently available on Netflix, Prime Video or
                    JioHotstar in India.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
