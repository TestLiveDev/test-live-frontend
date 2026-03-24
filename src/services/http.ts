import { apiBaseUrl } from "../config"
import { clearAuthTokens, getAccessToken, getRefreshToken, setAuthTokens } from "../auth"

class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

function buildUrl(path: string): string {
  return `${apiBaseUrl}${path}`
}

async function tryRefreshToken(): Promise<boolean> {
  const refreshToken = getRefreshToken()
  if (!refreshToken) {
    return false
  }

  const response = await fetch(buildUrl("/auth/refresh"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ refresh_token: refreshToken }),
  })

  if (!response.ok) {
    clearAuthTokens()
    return false
  }

  const payload = (await response.json()) as {
    access_token: string
    refresh_token: string
  }
  setAuthTokens(payload.access_token, payload.refresh_token)
  return true
}

async function request<T>(path: string, init?: RequestInit, allowRetry = true): Promise<T> {
  const accessToken = getAccessToken()
  const isFormDataBody = init?.body instanceof FormData
  const response = await fetch(buildUrl(path), {
    headers: {
      ...(isFormDataBody ? {} : { "Content-Type": "application/json" }),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...(init?.headers ?? {}),
    },
    ...init,
  })

  if (response.status === 401 && allowRetry && !path.startsWith("/auth/")) {
    const refreshed = await tryRefreshToken()
    if (refreshed) {
      return request<T>(path, init, false)
    }
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`

    try {
      const payload = (await response.json()) as { detail?: string }
      if (payload.detail) {
        message = payload.detail
      }
    } catch {
      message = response.statusText || message
    }

    throw new ApiError(message, response.status)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}

export { ApiError, request }
