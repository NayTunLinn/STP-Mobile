import type { ChangeEvent, FormEvent } from 'react'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import brandLogo from '../../../assets/sathapana-logo.jpg'
import { Button } from '../../../shared/ui/Button'
import { Card } from '../../../shared/ui/Card'
import { PasswordField } from '../../../shared/ui/PasswordField'
import { TextInput } from '../../../shared/ui/TextInput'
import { useAuth } from '../context/useAuth'
import { readLastDomain } from '../storage'
import type { LoginFormErrors, LoginFormValues } from '../types'
import { validateLoginForm } from '../validation/loginValidation'

const defaultValues: LoginFormValues = {
  domain: readLastDomain(),
  username: '',
  password: '',
}

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const [values, setValues] = useState<LoginFormValues>(defaultValues)
  const [errors, setErrors] = useState<LoginFormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const handleFieldChange =
    (field: keyof LoginFormValues) => (event: ChangeEvent<HTMLInputElement>) => {
      const nextValue = event.target.value

      setValues((current) => ({
        ...current,
        [field]: nextValue,
      }))

      setErrors((current) => {
        if (!current[field]) {
          return current
        }

        return {
          ...current,
          [field]: undefined,
        }
      })

      if (submitError) {
        setSubmitError('')
      }
    }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validateLoginForm(values)

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    try {
      setIsSubmitting(true)
      setSubmitError('')
      await login(values)

      const nextPath =
        (location.state as { from?: { pathname?: string } } | null)?.from
          ?.pathname ?? '/'

      navigate(nextPath, { replace: true })
    } catch (error) {
      if (error instanceof Error) {
        setSubmitError(error.message)
      } else {
        setSubmitError('Something went wrong while signing in.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <Card className="auth-card">
        <div className="auth-brand-wrap">
          <img src={brandLogo} alt="Sathapana Limited" className="auth-brand-logo" />
        </div>

        <header className="auth-header">
          <h1 className="auth-title">Welcome Back</h1>
          <p className="auth-subtitle">Please enter your details to sign in.</p>
        </header>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <TextInput
            id="domain"
            label="Domain"
            placeholder="Enter domain"
            autoComplete="url"
            value={values.domain}
            onChange={handleFieldChange('domain')}
            error={errors.domain}
          />

          <TextInput
            id="username"
            label="Username"
            placeholder="Enter username"
            autoComplete="username"
            value={values.username}
            onChange={handleFieldChange('username')}
            error={errors.username}
          />

          <PasswordField
            id="password"
            label="Password"
            placeholder="Enter password"
            autoComplete="current-password"
            value={values.password}
            onChange={handleFieldChange('password')}
            error={errors.password}
          />

          <div className="auth-footer">
            <button
              type="button"
              className="inline-link"
              onClick={() => undefined}
            >
              Forgot Password?
            </button>
          </div>

          {submitError ? (
            <div className="status-banner" role="alert">
              {submitError}
            </div>
          ) : null}

          <Button type="submit" isLoading={isSubmitting}>
            {isSubmitting ? 'Signing In...' : 'Sign In'}
          </Button>
        </form>
      </Card>
    </main>
  )
}
