
const API_URL = 'http://127.0.0.1:8000'

export interface Player {
  id: number
  nickname: string
  real_name: string | null
  country: string | null
  age: number | null
  team: string | null
  team_id: number | null
  photo_url: string | null
  rating: number
  kills: number
  deaths: number
  assists: number
}

export interface Team {
  id: number
  name: string
  tag: string | null
  country: string | null
  logo_url: string | null
  description: string | null
}

export interface Tournament {
  id: number
  name: string
  location: string | null
  start_date: string | null
  end_date: string | null
  prize_pool: string | null
  status: string
  description: string | null
  image_url: string | null
}

export interface Match {
  id: number
  team1_id: number
  team2_id: number
  tournament_id: number | null
  team1_score: number
  team2_score: number
  match_date: string | null
  status: string
}

export interface User {
  id: number
  username: string
  email: string
  is_active: boolean
  is_admin: boolean
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  })

  if (!response.ok) {
    let message = `Request failed (${response.status})`

    try {
      const body = await response.json()
      message = body.detail || message
    } catch {
      // Response may not contain JSON.
    }

    throw new Error(message)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}

export const apiGet = <T,>(endpoint: string) =>
  request<T>(endpoint)

export const getPlayers = () =>
  apiGet<Player[]>('/players/')

export const getTeams = () =>
  apiGet<Team[]>('/teams/')

export const getMatches = () =>
  apiGet<Match[]>('/matches/')

export const getTournaments = () =>
  apiGet<Tournament[]>('/tournaments/')

export async function login(
  username: string,
  password: string
): Promise<string> {
  const body = new URLSearchParams({ username, password })

  const response = await fetch(`${API_URL}/users/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body,
  })

  if (!response.ok) {
    let message = 'Login failed'

    try {
      message = (await response.json()).detail || message
    } catch {
      // Ignore non-JSON responses.
    }

    throw new Error(message)
  }

  const data: { access_token: string } = await response.json()
  return data.access_token
}

export function getCurrentUser(token: string): Promise<User> {
  return request<User>('/users/me', {}, token)
}

export function register(
  username: string,
  email: string,
  password: string
): Promise<User> {
  return request<User>('/users/', {
    method: 'POST',
    body: JSON.stringify({ username, email, password }),
  })
}

// ADMIN CRUD OPERATIONS

export function createPlayer(data: Omit<Player, 'id'>, token: string) {
  return request<Player>('/players/', {
    method: 'POST',
    body: JSON.stringify(data),
  }, token)
}

export function updatePlayer(id: number, data: Partial<Player>, token: string) {
  return request<Player>(`/players/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }, token)
}

export function deletePlayer(id: number, token: string) {
  return request<void>(`/players/${id}`, {
    method: 'DELETE',
  }, token)
}

export function createTeam(data: Omit<Team, 'id'>, token: string) {
  return request<Team>('/teams/', {
    method: 'POST',
    body: JSON.stringify(data),
  }, token)
}

export function updateTeam(id: number, data: Partial<Team>, token: string) {
  return request<Team>(`/teams/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }, token)
}

export function deleteTeam(id: number, token: string) {
  return request<void>(`/teams/${id}`, {
    method: 'DELETE',
  }, token)
}

export function createMatch(data: Omit<Match, 'id'>, token: string) {
  return request<Match>('/matches/', {
    method: 'POST',
    body: JSON.stringify(data),
  }, token)
}

export function updateMatch(id: number, data: Partial<Match>, token: string) {
  return request<Match>(`/matches/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }, token)
}

export function deleteMatch(id: number, token: string) {
  return request<void>(`/matches/${id}`, {
    method: 'DELETE',
  }, token)
}

export function createTournament(data: Omit<Tournament, 'id'>, token: string) {
  return request<Tournament>('/tournaments/', {
    method: 'POST',
    body: JSON.stringify(data),
  }, token)
}

export function updateTournament(
  id: number,
  data: Partial<Tournament>,
  token: string,
) {
  return request<Tournament>(`/tournaments/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }, token)
}

export function deleteTournament(id: number, token: string) {
  return request<void>(`/tournaments/${id}`, {
    method: 'DELETE',
  }, token)
}
