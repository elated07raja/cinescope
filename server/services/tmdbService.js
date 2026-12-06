
const TMDB_BASE_URL = 'https://api.themoviedb.org/3'

export const getPopularMovies = async () => {
  const response = await fetch(
    `${TMDB_BASE_URL}/movie/popular?language=en-US&page=1`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${process.env.TMDB_BEARER_TOKEN}`,
        accept: 'application/json'
      },
      signal: AbortSignal.timeout(15000)
    }
  )

  if (!response.ok) {
    const errorData = await response.json()

    console.error('TMDB API Error:', errorData)

    throw new Error(
      errorData.status_message || 'TMDB API request failed'
    )
  }

  const data = await response.json()

  return data.results
}
