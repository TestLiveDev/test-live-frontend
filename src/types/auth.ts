export interface AuthUser {
  id: number
  email: string
  full_name: string | null
  is_active: boolean
}

export interface AuthLoginPayload {
  email: string
  password: string
}

export interface AuthRegisterPayload {
  email: string
  password: string
  full_name: string | null
}

export interface AuthTokenPair {
  access_token: string
  refresh_token: string
  token_type: string
}
