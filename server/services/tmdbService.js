
const TMDB_BASE_URL = 'https://api.themoviedb.org/3'

const movieDetailsCache = new Map()

const inFlightRequests = new Map()

const CACHE_TTL_MS = 10 * 60 * 1000


class TmdbApiError extends Error {
  constructor(message, category, statusCode = null, retryable = false) {
    super(message)
    this.name = 'TmdbApiError'
    this.category = category
    this.statusCode = statusCode
    this.retryable = retryable
  }
}

const fetchFromTmdb = async (endpoint) => {
  let response

  try {
    response = await fetch(`${TMDB_BASE_URL}${endpoint}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${process.env.TMDB_BEARER_TOKEN}`,
        accept: 'application/json'
      },
      signal: AbortSignal.timeout(15000)
    })
  } catch (error) {
    if (error.name === 'TimeoutError' || error.name === 'AbortError') {
      throw new TmdbApiError(
        'TMDB request timed out',
        'TIMEOUT',
        null,
        true
      )
    }

    throw new TmdbApiError(
      'Unable to connect to TMDB',
      'NETWORK_ERROR',
      null,
      true
    )
  }

  if (!response.ok) {
    let errorData = {}

    try {
      errorData = await response.json()
    } catch {
      // Response body wasn't valid JSON
    }

    let category = 'UNKNOWN_ERROR'
    let retryable = false

    if (response.status === 401 || response.status === 403) {
      category = 'AUTH_ERROR'
    } else if (response.status === 404) {
      category = 'NOT_FOUND'
    } else if (response.status === 429) {
      category = 'RATE_LIMIT'
      retryable = true
    } else if (response.status >= 500) {
      category = 'TMDB_SERVER_ERROR'
      retryable = true
    }

    throw new TmdbApiError(
      errorData.status_message || 'TMDB request failed',
      category,
      response.status,
      retryable
    )
  }

  return response.json()
}


export const getPopularMovies = async () => {
  const data = await fetchFromTmdb(
    '/movie/popular?language=en-US&page=1'
  )

  return data.results
}


export const searchMovies = async (query, page = 1) => {
  const params = new URLSearchParams({
    query,
    language: 'en-US',
    page: String(page),
    include_adult: 'false'
  })

  const data = await fetchFromTmdb(
    `/search/movie?${params.toString()}`
  )

  return {
    results: data.results,
    page: data.page,
    totalPages: data.total_pages,
    totalResults: data.total_results
  }
}





export const getMovieDetails = async (movieId) => {
  // 1. Check completed response cache
  const cachedMovie = movieDetailsCache.get(movieId)

  if (cachedMovie && cachedMovie.expiresAt > Date.now()) {
    console.log(`TMDB cache hit: ${movieId}`)
    return cachedMovie.data
  }

  // Remove expired cache entry
  if (cachedMovie) {
    movieDetailsCache.delete(movieId)
  }

  // 2. Check whether this movie is already being fetched
  const existingRequest = inFlightRequests.get(movieId)

  if (existingRequest) {
    console.log(`Reusing in-flight request: ${movieId}`)
    return existingRequest
  }

  console.log(`TMDB cache miss: ${movieId}`)

  // 3. Start a new TMDB request
  const requestPromise = (async () => {
  const movie = await fetchFromTmdb(
    `/movie/${movieId}?language=en-US`
  )

  movieDetailsCache.set(movieId, {
    data: movie,
    expiresAt: Date.now() + CACHE_TTL_MS
  })

  return movie
})()

  // 5. Register the request immediately
  inFlightRequests.set(movieId, requestPromise)

  try {
    return await requestPromise
  } finally {
    // 6. Clean up after success or failure
    inFlightRequests.delete(movieId)
  }
}


// Get trending movies and TV shows
export const getTrendingContent = async () => {
  const data = await fetchFromTmdb(
    '/trending/all/week?language=en-US'
  )

  return data.results.filter(
    (item) => item.media_type === 'movie' || item.media_type === 'tv'
  )
}


// Get popular TV shows available on selected streaming platforms in India
export const getWebSeries = async () => {
  // 1. Fetch streaming providers available in India
  const providerData = await fetchFromTmdb(
    '/watch/providers/tv?language=en-US&watch_region=IN'
  )

  // 2. Identify our selected providers dynamically
  const selectedProviders = providerData.results.filter((provider) => {
    const name = provider.provider_name.toLowerCase()

    return (
      name.includes('netflix') ||
      name.includes('amazon prime video') ||
      name === 'prime video' ||
      name.includes('jiohotstar') ||
      name === 'hotstar'
    )
  })

  const providerIds = selectedProviders.map(
    (provider) => provider.provider_id
  )

  // 3. Handle missing provider data
  if (!providerIds.length) {
    return {
      results: [],
      providers: []
    }
  }

  // 4. Discover TV shows available on any selected provider
  const params = new URLSearchParams({
    language: 'en-US',
    watch_region: 'IN',
    with_watch_providers: providerIds.join('|'),
    with_watch_monetization_types: 'flatrate',
    sort_by: 'popularity.desc',
    page: '1'
  })

  const data = await fetchFromTmdb(
    `/discover/tv?${params.toString()}`
  )

  return {
    results: data.results,
    providers: selectedProviders.map((provider) => ({
      id: provider.provider_id,
      name: provider.provider_name,
      logoPath: provider.logo_path
    }))
  }
}


export const getTvShowProviders = async (tvId) => {
  const data = await fetchFromTmdb(
    `/tv/${tvId}/watch/providers`
  )

  const indiaData = data.results?.IN

  return {
    link: indiaData?.link || null,
    providers: indiaData?.flatrate || []
  }
}
