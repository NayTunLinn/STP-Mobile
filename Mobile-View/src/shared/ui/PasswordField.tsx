import { useId, useState, type InputHTMLAttributes } from 'react'
import { EyeIcon } from './icons/EyeIcon'

type PasswordFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type'
> & {
  label: string
  error?: string
}

export function PasswordField({
  label,
  error,
  id,
  className,
  ...props
}: PasswordFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const inputClasses = ['text-input', error ? 'text-input-error' : '', className]
    .filter(Boolean)
    .join(' ')
  const [isVisible, setIsVisible] = useState(false)

  return (
    <div className="field-group">
      <label className="field-label" htmlFor={inputId}>
        {label}
      </label>

      <div className="input-wrap">
        <input
          id={inputId}
          className={inputClasses}
          type={isVisible ? 'text' : 'password'}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          {...props}
        />

        <button
          type="button"
          className="input-action"
          aria-label={isVisible ? 'Hide password' : 'Show password'}
          onClick={() => setIsVisible((current) => !current)}
        >
          <EyeIcon open={isVisible} />
        </button>
      </div>

      <span id={`${inputId}-error`} className="field-message" role="alert">
        {error ?? ''}
      </span>
    </div>
  )
}
