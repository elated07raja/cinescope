
import { apiRequest } from './api'

export const getTrendingContent = () => {
  return apiRequest('/movies/trending')
}

export const getWebSeries = () => {
  return apiRequest('/movies/web-series')
}

export const getTvShowProviders = (tvId) => {
  return apiRequest(`/movies/${tvId}/providers`)
}