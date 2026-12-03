import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { LoginCredentials, SessionUser } from './types'
import type { AuthService } from '../api/auth.service'
import { serviceProvider } from '@/shared/api'

const ACCESS_TOKEN_KEY = 'accessToken'
const REFRESH_TOKEN_KEY = 'refreshToken'
const AUTH_USER_KEY = 'authUser'

function readStoredUser(): SessionUser | null {
  try {
    const saved = localStorage.getItem(AUTH_USER_KEY)
    return saved ? (JSON.parse(saved) as SessionUser) : null
  } catch {
    return null
  }
}

export const useSessionStore = defineStore('session', () => {
  const getAuthService = () => serviceProvider.get<AuthService>('auth')

  const accessToken = ref<string | null>(localStorage.getItem(ACCESS_TOKEN_KEY))
  const refreshToken = ref<string | null>(localStorage.getItem(REFRESH_TOKEN_KEY))
  const user = ref<SessionUser | null>(readStoredUser())
  const isLoading = ref<boolean>(false)
  const error = ref<string | null>(null)

  const isAuthenticated = computed(() => Boolean(accessToken.value))

  function setUser(newUser: SessionUser | null): void {
    user.value = newUser
    if (newUser) {
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(newUser))
    } else {
      localStorage.removeItem(AUTH_USER_KEY)
    }
  }

  function setSession(
    newAccessToken: string,
    newRefreshToken: string,
    sessionUser?: SessionUser | null,
  ): void {
    accessToken.value = newAccessToken
    refreshToken.value = newRefreshToken
    localStorage.setItem(ACCESS_TOKEN_KEY, newAccessToken)
    localStorage.setItem(REFRESH_TOKEN_KEY, newRefreshToken)

    if (sessionUser !== undefined) {
      setUser(sessionUser)
    }
  }

  function clearSession(): void {
    accessToken.value = null
    refreshToken.value = null
    user.value = null
    error.value = null
    localStorage.removeItem(ACCESS_TOKEN_KEY)
    localStorage.removeItem(REFRESH_TOKEN_KEY)
    localStorage.removeItem(AUTH_USER_KEY)
  }

  async function login(credentials: LoginCredentials) {
    isLoading.value = true
    error.value = null
    try {
      const response = await getAuthService().login(credentials)
      const sessionUser: SessionUser = {
        id: response.id,
        username: response.username,
        email: response.email,
        firstName: response.firstName,
        lastName: response.lastName,
        gender: response.gender,
        image: response.image,
      }
      setSession(response.accessToken, response.refreshToken, sessionUser)
      return response
    } catch (err: unknown) {
      error.value = err instanceof Error ? err.message : 'Login failed'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  function logout(): void {
    clearSession()
  }

  async function fetchCurrentUser(): Promise<SessionUser | null> {
    if (!accessToken.value) return null
    try {
      const currentUser = await getAuthService().getMe()
      setUser(currentUser)
      return currentUser
    } catch {
      return null
    }
  }

  async function refreshTokens(): Promise<boolean> {
    if (!refreshToken.value) {
      clearSession()
      return false
    }
    try {
      const data = await getAuthService().refresh(refreshToken.value)
      setSession(data.accessToken, data.refreshToken)
      return true
    } catch {
      clearSession()
      return false
    }
  }

  return {
    user,
    accessToken,
    refreshToken,
    isLoading,
    error,
    isAuthenticated,
    setSession,
    clearSession,
    setUser,
    login,
    logout,
    fetchCurrentUser,
    refreshTokens,
  }
})
