import type { AuthSession } from './types'

const storageKey = 'cuscen.mobile.auth'
const domainStorageKey = 'cuscen.mobile.lastDomain'

export function readStoredSession(): AuthSession | null {
  const rawValue = window.localStorage.getItem(storageKey)

  if (!rawValue) {
    return null
  }

  try {
    return JSON.parse(rawValue) as AuthSession
  } catch {
    window.localStorage.removeItem(storageKey)
    return null
  }
}

export function saveSession(session: AuthSession) {
  window.localStorage.setItem(storageKey, JSON.stringify(session))
  saveLastDomain(session.domain)
}

export function clearStoredSession() {
  window.localStorage.removeItem(storageKey)
}

export function readLastDomain() {
  return window.localStorage.getItem(domainStorageKey) ?? ''
}

export function saveLastDomain(domain: string) {
  const nextDomain = domain.trim()

  if (!nextDomain) {
    return
  }

  window.localStorage.setItem(domainStorageKey, nextDomain)
}
