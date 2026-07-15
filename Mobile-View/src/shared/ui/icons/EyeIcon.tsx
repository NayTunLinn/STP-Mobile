type EyeIconProps = {
  open?: boolean
}

export function EyeIcon({ open = false }: EyeIconProps) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M1.667 10s3.03-5 8.333-5 8.333 5 8.333 5-3.03 5-8.333 5-8.333-5-8.333-5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="10"
        cy="10"
        r="2.5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      {open ? null : (
        <path
          d="M3 17 17 3"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
    </svg>
  )
}
