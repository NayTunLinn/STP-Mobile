import { AuthApiError } from '../../auth/api/login'
import type { AuthSession } from '../../auth/types'

export async function fetchPurchaseRequestPrintPdf(
  session: AuthSession,
  requestNumber: string,
  documentType: string,
): Promise<Blob> {
  const url = new URL('/api/PurchaseRequestApp/PrintView', `${session.domain}/`)
  url.searchParams.set('requestNumber', requestNumber)
  url.searchParams.set('docType', documentType)

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${session.token}`,
    },
  })

  if (!response.ok) {
    throw new AuthApiError('Unable to load print PDF.', response.status)
  }

  return response.blob()
}
