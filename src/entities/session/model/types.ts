export interface SessionUser {
  id: number
  username: string
  email: string
  firstName: string
  lastName: string
  gender: 'male' | 'female' | 'other'
  image?: string
}

export interface LoginCredentials {
  username: string
  password?: string
  expiresInMins?: number
}

export interface AuthResponse {
  id: number
  username: string
  email: string
  firstName: string
  lastName: string
  gender: 'male' | 'female' | 'other'
  image: string
  accessToken: string
  refreshToken: string
}

export interface RefreshResponse {
  accessToken: string
  refreshToken: string
}
