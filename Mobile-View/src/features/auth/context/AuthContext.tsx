import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { loginRequest } from '../api/login'
import {
  clearStoredSession,
  readStoredSession,
  saveLastDomain,
  saveSession,
} from '../storage'
import type { AuthContextValue, AuthSession, LoginFormValues } from '../types'
import { AuthContext } from './AuthContextValue'

type AuthProviderProps = {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<AuthSession | null>(null)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    setSession(readStoredSession())
    setIsReady(true)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isAuthenticated: Boolean(session),
      isReady,
      async login(values: LoginFormValues) {
        const nextSession = await loginRequest(values)
        saveSession(nextSession)
        setSession(nextSession)
      },
      logout() {
        if (session?.domain) {
          saveLastDomain(session.domain)
        }

        clearStoredSession()
        setSession(null)
      },
    }),
    [isReady, session],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
