const pdfRequests = new Map<string, Promise<Blob>>()

export function loadPdfOnce(key: string, loader: () => Promise<Blob>) {
  const existingRequest = pdfRequests.get(key)

  if (existingRequest) {
    return existingRequest
  }

  const request = loader().catch((error: unknown) => {
    pdfRequests.delete(key)
    throw error
  })

  pdfRequests.set(key, request)

  return request
}
