import type { AuthSession, LoginFormValues } from '../types'

export async function createDemoSession(
  values: LoginFormValues,
): Promise<AuthSession> {
  return {
    domain: values.domain.trim(),
    token: 'demo-session-token',
    user: {
      username: values.username.trim(),
      name: 'Admin',
      role: 'Admin',
      office: 'Head Office',
    },
  }
}
