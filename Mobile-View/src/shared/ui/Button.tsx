import type { ButtonHTMLAttributes } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary'
  isLoading?: boolean
}

export function Button({
  variant = 'primary',
  isLoading = false,
  className = '',
  disabled,
  children,
  ...props
}: ButtonProps) {
  const classes = ['button', `button-${variant}`, className].filter(Boolean)

  return (
    <button
      className={classes.join(' ')}
      disabled={disabled || isLoading}
      {...props}
    >
      {children}
    </button>
  )
}
