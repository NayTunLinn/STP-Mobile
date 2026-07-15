import { AuthApiError } from '../../auth/api/login'
import type { AuthSession } from '../../auth/types'

type UnknownRecord = Record<string, unknown>

export type PurchaseRequestItem = {
  id: number
  requestNumber: string
  documentType: string
  property: string
  location: string
  department: string
  reStatus: string
  totalQty: number
  totalCost: number
  currencyCode: string
  comment: string
  createdBy: string
  createdOn: string
}

export type PurchaseRequestResponse = {
  total: number
  result: PurchaseRequestItem[]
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

function mapPurchaseRequest(raw: unknown): PurchaseRequestItem | null {
  if (!isRecord(raw)) {
    return null
  }

  return {
    id: asNumber(raw.ID),
    requestNumber: asString(raw.RequestNumber),
    documentType: asString(raw.DocumentType),
    property: asString(raw.Property),
    location: asString(raw.Location),
    department: asString(raw.Department),
    reStatus: asString(raw.ReStatus),
    totalQty: asNumber(raw.TotalQty),
    totalCost: asNumber(raw.TotalCost),
    currencyCode: asString(raw.CurrencyCode),
    comment: asString(raw.Comment),
    createdBy: asString(raw.CreatedBy),
    createdOn: asString(raw.CreatedOn),
  }
}

export async function fetchPendingPurchaseRequests(
  session: AuthSession,
): Promise<PurchaseRequestResponse> {
  const url = new URL(
    '/api/PurchaseRequestApp/GetPendingApproval',
    `${session.domain}/`,
  )

  url.searchParams.set('Limit', '20')
  url.searchParams.set('Offset', '0')

  const plant = getPlant(session)
  if (plant) {
    url.searchParams.set('Plant', plant)
  }

  url.searchParams.set('Status', 'PENDING')

  const response = await fetch(
    url.toString(),
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${session.token}`,
      },
    },
  )

  const payload = (await response.json().catch(() => null)) as unknown

  if (!response.ok) {
    throw new AuthApiError(
      extractMessage(payload, 'Unable to load pending purchase requests.'),
      response.status,
    )
  }

  if (!isRecord(payload)) {
    throw new AuthApiError('The purchase request response was invalid.', 500)
  }

  const rawItems = Array.isArray(payload.Result) ? payload.Result : []

  return {
    total: asNumber(payload.Total, rawItems.length),
    result: rawItems
      .map(mapPurchaseRequest)
      .filter((item): item is PurchaseRequestItem => item !== null),
    message: extractMessage(payload, ''),
  }
}
