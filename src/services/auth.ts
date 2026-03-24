import type {
  AuthLoginPayload,
  AuthRegisterPayload,
  AuthTokenPair,
  AuthUser,
} from "../types/auth"

import { request } from "./http"

export const authApi = {
  login(payload: AuthLoginPayload): Promise<AuthTokenPair> {
    return request<AuthTokenPair>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    })
  },

  register(payload: AuthRegisterPayload): Promise<AuthUser> {
    return request<AuthUser>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    })
  },

  refresh(refreshToken: string): Promise<AuthTokenPair> {
    return request<AuthTokenPair>("/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refresh_token: refreshToken }),
    })
  },

  me(): Promise<AuthUser> {
    return request<AuthUser>("/auth/me")
  },

  logout(): Promise<void> {
    return request<void>("/auth/logout", {
      method: "POST",
    })
  },
}
