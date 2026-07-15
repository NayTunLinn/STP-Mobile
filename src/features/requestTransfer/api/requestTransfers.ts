import { AuthApiError } from '../../auth/api/login'
import type { AuthSession } from '../../auth/types'

type UnknownRecord = Record<string, unknown>

export type RequestTransferItem = {
  id: number
  requestNumber: string
  documentType: string
  property: string
  location: string
  reStatus: string
}

export type RequestTransferResponse = {
  total: number
  result: RequestTransferItem[]
  message: string
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null
}

function asString(value: unknown, fallback = '') {
  return typeof value === 'string' ? value : fallback
}

function asNumber(value: unknown, fallback = 0) {
  return typeof value === 'number' ? value : fallback
}

function firstString(raw: UnknownRecord, keys: string[]) {
  for (const key of keys) {
    const value = raw[key]

    if (typeof value === 'string' && value.trim()) {
      return value
    }
  }

  return ''
}

function extractMessage(payload: unknown, fallback: string) {
  if (!isRecord(payload)) {
    return fallback
  }

  if (typeof payload.Message === 'string' && payload.Message.trim()) {
    return payload.Message
  }

  for (const key of ['message', 'error', 'detail', 'title']) {
    const value = payload[key]
    if (typeof value === 'string' && value.trim()) {
      return value
    }
  }

  return fallback
}

function getPlant(session: AuthSession) {
  const companies = session.user.accessCompanies

  if (Array.isArray(companies) && isRecord(companies[0])) {
    return asString(companies[0].Plant)
  }

  return ''
}

function mapRequestTransfer(raw: unknown): RequestTransferItem | null {
  if (!isRecord(raw)) {
    return null
  }

  return {
    id: asNumber(raw.ID),
    requestNumber: firstString(raw, [
      'RequestNumber',
      'TransferNumber',
      'DocumentNo',
      'DocumentNumber',
      'RequestNo',
    ]),
    documentType: firstString(raw, ['DocumentType', 'DocType', 'PropertyType']),
    property: asString(raw.Property),
    location: firstString(raw, ['Location', 'Branch', 'ToLocation', 'FromLocation']),
    reStatus: firstString(raw, ['ReStatus', 'Status']),
  }
}

export async function fetchPendingRequestTransfers(
  session: AuthSession,
): Promise<RequestTransferResponse> {
  const url = new URL('/api/StoreRequest/GetPendingApproval', `${session.domain}/`)

  url.searchParams.set('Limit', '20')
  url.searchParams.set('Offset', '0')

  const plant = getPlant(session)
  if (plant) {
    url.searchParams.set('Plant', plant)
  }

  url.searchParams.set('Status', 'PENDING')

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${session.token}`,
    },
  })

  const payload = (await response.json().catch(() => null)) as unknown

  if (!response.ok) {
    throw new AuthApiError(
      extractMessage(payload, 'Unable to load pending request transfers.'),
      response.status,
    )
  }

  if (!isRecord(payload)) {
    throw new AuthApiError('The request transfer response was invalid.', 500)
  }

  const rawItems = Array.isArray(payload.Result) ? payload.Result : []

  return {
    total: asNumber(payload.Total, rawItems.length),
    result: rawItems
      .map(mapRequestTransfer)
      .filter((item): item is RequestTransferItem => item !== null),
    message: extractMessage(payload, ''),
  }
}
