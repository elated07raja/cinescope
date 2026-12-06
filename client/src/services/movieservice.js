const API_BASE_URL = '/api/movies'

export const getPopularMovies = async () => {
  const response = await fetch(`${API_BASE_URL}/popular`)

  if (!response.ok) {
    throw new Error('Failed to fetch popular movies')
  }

  const result = await response.json()

  return result.data
}