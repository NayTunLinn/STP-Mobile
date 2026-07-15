import { AuthApiError } from '../../auth/api/login'
import type { AuthSession } from '../../auth/types'

export async function fetchAssetTransferPrintPdf(
  session: AuthSession,
  requestNumber: string,
): Promise<Blob> {
  const url = new URL('/api/AssetTransferApp/PrintView', `${session.domain}/`)
  url.searchParams.set('requestNumber', requestNumber)

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${session.token}`,
    },
  })

  if (!response.ok) {
    throw new AuthApiError('Unable to load asset transfer print PDF.', response.status)
  }

  return response.blob()
}
