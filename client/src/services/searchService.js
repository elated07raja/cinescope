import { apiRequest } from './api'

export const searchMovies = (query, page = 1) => {
  const params = new URLSearchParams({
    query,
    page: String(page)
  })

  return apiRequest(`/movies/search?${params.toString()}`)
}
