import { normalizeDomain } from '../../../shared/lib/normalizeDomain'
import type { LoginFormErrors, LoginFormValues } from '../types'

export function validateLoginForm(
  values: LoginFormValues,
): LoginFormErrors {
  const errors: LoginFormErrors = {}

  if (!values.domain.trim()) {
    errors.domain = 'Domain is required.'
  } else {
    try {
      normalizeDomain(values.domain)
    } catch {
      errors.domain = 'Please enter a valid domain or URL.'
    }
  }

  if (!values.username.trim()) {
    errors.username = 'Username is required.'
  }

  if (!values.password.trim()) {
    errors.password = 'Password is required.'
  }

  return errors
}
