export function normalizeDomain(value: string) {
  const trimmed = value.trim()

  if (!trimmed) {
    throw new Error('Domain is required.')
  }

  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`

  const url = new URL(withProtocol)

  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('Only HTTP and HTTPS domains are supported.')
  }

  return url.origin
}
