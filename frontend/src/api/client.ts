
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

export async function apiGet<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`)

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`)
  }

  return response.json()
}

export async function getPlayers(): Promise<Player[]> {
  return apiGet<Player[]>('/players/')
}

export async function getTeams(): Promise<Team[]> {
  return apiGet<Team[]>('/teams/')
}
