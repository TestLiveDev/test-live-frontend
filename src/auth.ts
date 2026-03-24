import { reactive, readonly } from "vue"

import type { AuthUser } from "./types/auth"
import { authApi } from "./services/session"

const ACCESS_TOKEN_KEY = "testlive.access_token"
const REFRESH_TOKEN_KEY = "testlive.refresh_token"

const state = reactive({
  initialized: false,
  isAuthenticated: false,
  user: null as AuthUser | null,
})

function getStorage() {
  if (typeof window === "undefined") {
    return null
  }

  return window.localStorage
}

export function getAccessToken(): string | null {
  return getStorage()?.getItem(ACCESS_TOKEN_KEY) ?? null
}

export function getRefreshToken(): string | null {
  return getStorage()?.getItem(REFRESH_TOKEN_KEY) ?? null
}

export function setAuthTokens(accessToken: string, refreshToken: string) {
  const storage = getStorage()
  storage?.setItem(ACCESS_TOKEN_KEY, accessToken)
  storage?.setItem(REFRESH_TOKEN_KEY, refreshToken)
}

export function clearAuthTokens() {
  const storage = getStorage()
  storage?.removeItem(ACCESS_TOKEN_KEY)
  storage?.removeItem(REFRESH_TOKEN_KEY)
}

export async function bootstrapAuth() {
  if (state.initialized) {
    return
  }

  const accessToken = getAccessToken()
  const refreshToken = getRefreshToken()
  if (!accessToken && !refreshToken) {
    state.initialized = true
    return
  }

  try {
    const user = await authApi.me()
    state.user = user
    state.isAuthenticated = true
  } catch {
    clearAuthTokens()
    state.user = null
    state.isAuthenticated = false
  } finally {
    state.initialized = true
  }
}

export async function login(email: string, password: string) {
  const tokens = await authApi.login({ email, password })
  setAuthTokens(tokens.access_token, tokens.refresh_token)
  const user = await authApi.me()
  state.user = user
  state.isAuthenticated = true
  state.initialized = true
  return user
}

export async function register(email: string, password: string, fullName: string | null) {
  await authApi.register({ email, password, full_name: fullName })
  return login(email, password)
}

export async function logout() {
  try {
    if (state.isAuthenticated) {
      await authApi.logout()
    }
  } catch {
    // ignore logout transport issues
  } finally {
    clearAuthTokens()
    state.user = null
    state.isAuthenticated = false
    state.initialized = true
  }
}

export function useAuthState() {
  return readonly(state)
}
