export type AuthUser = Record<string, unknown>

export type AuthSession = {
  domain: string
  token: string
  user: AuthUser
}

export type LoginFormValues = {
  domain: string
  username: string
  password: string
}

export type LoginFormErrors = Partial<Record<keyof LoginFormValues, string>>

export type AuthContextValue = {
  session: AuthSession | null
  isAuthenticated: boolean
  isReady: boolean
  login: (values: LoginFormValues) => Promise<void>
  logout: () => void
}
