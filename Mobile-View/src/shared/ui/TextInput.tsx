import { useId, type InputHTMLAttributes } from 'react'

type TextInputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
}

export function TextInput({
  label,
  error,
  id,
  className,
  ...props
}: TextInputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const inputClasses = ['text-input', error ? 'text-input-error' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="field-group">
      <label className="field-label" htmlFor={inputId}>
        {label}
      </label>

      <input
        id={inputId}
        className={inputClasses}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${inputId}-error` : undefined}
        {...props}
      />

      <span id={`${inputId}-error`} className="field-message" role="alert">
        {error ?? ''}
      </span>
    </div>
  )
}
