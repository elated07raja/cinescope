
import { apiRequest } from './api'

export const getWatchlists = (token) => {
  return apiRequest('/watchlists', {}, token)
}

export const getWatchlistById = (id, token) => {
  return apiRequest(`/watchlists/${id}`, {}, token)
}

export const createWatchlist = (name, token) => {
  return apiRequest('/watchlists', {
    method: 'POST',
    body: JSON.stringify({ name })
  }, token)
}

export const renameWatchlist = (id, name, token) => {
  return apiRequest(`/watchlists/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ name })
  }, token)
}

export const deleteWatchlist = (id, token) => {
  return apiRequest(`/watchlists/${id}`, {
    method: 'DELETE'
  }, token)
}

export const addMovieToWatchlist = (id, tmdbMovieId, token) => {
  return apiRequest(`/watchlists/${id}/movies`, {
    method: 'POST',
    body: JSON.stringify({ tmdbMovieId })
  }, token)
}

export const removeMovieFromWatchlist = (id, tmdbMovieId, token) => {
  return apiRequest(`/watchlists/${id}/movies/${tmdbMovieId}`, {
    method: 'DELETE'
  }, token)
}
