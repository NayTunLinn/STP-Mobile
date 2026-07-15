import { normalizeDomain } from '../../../shared/lib/normalizeDomain'
import type { AuthSession, AuthUser, LoginFormValues } from '../types'

type UnknownRecord = Record<string, unknown>

export class AuthApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'AuthApiError'
    this.status = status
  }
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null
}

function extractMessage(payload: unknown, fallback: string) {
  if (!isRecord(payload)) {
    return fallback
  }

  for (const key of ['message', 'error', 'detail', 'title']) {
    const value = payload[key]
    if (typeof value === 'string' && value.trim()) {
      return value
    }
  }

  if (typeof payload.Message === 'string' && payload.Message.trim()) {
    return payload.Message
  }

  const nestedErrors = payload.errors
  if (Array.isArray(nestedErrors) && typeof nestedErrors[0] === 'string') {
    return nestedErrors[0]
  }

  return fallback
}

function extractToken(payload: unknown): string | null {
  if (!isRecord(payload)) {
    return null
  }

  for (const key of ['token', 'accessToken', 'access_token', 'jwt']) {
    const value = payload[key]
    if (typeof value === 'string' && value.trim()) {
      return value
    }
  }

  if (isRecord(payload.data)) {
    return extractToken(payload.data)
  }

  if (isRecord(payload.Result)) {
    return extractToken(payload.Result)
  }

  return null
}

function extractUser(payload: unknown, username: string): AuthUser {
  if (isRecord(payload)) {
    for (const key of ['user', 'profile']) {
      const value = payload[key]
      if (isRecord(value)) {
        return value
      }
    }

    if (isRecord(payload.data)) {
      return extractUser(payload.data, username)
    }

    if (isRecord(payload.Result)) {
      const result = payload.Result

      return {
        username,
        tokenType:
          typeof result.tokenType === 'string' ? result.tokenType : undefined,
        expiresIn:
          typeof result.expiresIn === 'number' ? result.expiresIn : undefined,
        refreshToken:
          typeof result.refreshToken === 'string'
            ? result.refreshToken
            : undefined,
        refreshTokenExpiresAt:
          typeof result.refreshTokenExpiresAt === 'string'
            ? result.refreshTokenExpiresAt
            : undefined,
        accessCompanies: Array.isArray(result.accessCompanies)
          ? result.accessCompanies
          : [],
      }
    }
  }

  return { username }
}

async function readResponsePayload(response: Response) {
  const rawText = await response.text()

  if (!rawText) {
    return null
  }

  try {
    return JSON.parse(rawText) as unknown
  } catch {
    return rawText
  }
}

export async function loginRequest(
  values: LoginFormValues,
): Promise<AuthSession> {
  const normalizedDomain = normalizeDomain(values.domain)
  const response = await fetch(`${normalizedDomain}/api/auth/loginv2`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      username: values.username,
      password: values.password,
    }),
  })

  const payload = await readResponsePayload(response)

  if (!response.ok) {
    throw new AuthApiError(
      extractMessage(payload, 'Unable to sign in with those credentials.'),
      response.status,
    )
  }

  const token = extractToken(payload)

  if (!token) {
    throw new AuthApiError(
      'Login succeeded but no auth token was returned by the server.',
      response.status,
    )
  }

  return {
    domain: normalizedDomain,
    token,
    user: extractUser(payload, values.username),
  }
}
