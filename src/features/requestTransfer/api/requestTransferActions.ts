import { AuthApiError } from '../../auth/api/login'
import type { AuthSession } from '../../auth/types'

type UnknownRecord = Record<string, unknown>

export type RequestTransferActionInput = {
  companyCode: string
  branch: string
  documentNo: string
  requestNumber: string
  documentType: string
  reasonCode?: string
  comment?: string
  note?: string
}

export type RequestTransferReasonCode = {
  reasonCode: string
  description: string
  indicator: string
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null
}

function asString(value: unknown, fallback = '') {
  return typeof value === 'string' ? value : fallback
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

function mapReasonCode(raw: unknown): RequestTransferReasonCode | null {
  if (!isRecord(raw)) {
    return null
  }

  const reasonCode = asString(raw.ReasonCode)

  if (!reasonCode) {
    return null
  }

  return {
    reasonCode,
    description: asString(raw.Description1) || asString(raw.Description2) || reasonCode,
    indicator: asString(raw.Indicator),
  }
}

async function postRequestTransferAction(
  session: AuthSession,
  path: string,
  input: RequestTransferActionInput,
  fallbackMessage: string,
) {
  const response = await fetch(`${session.domain}${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${session.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      CompanyCode: input.companyCode,
      Branch: input.branch,
      DocumentNo: input.documentNo,
      RequestNumber: input.requestNumber,
      DocumentType: input.documentType,
      ReasonCode: input.reasonCode ?? '',
      Comment: input.comment ?? '',
      Note: input.note ?? '',
    }),
  })

  const payload = (await response.json().catch(() => null)) as unknown

  if (!response.ok) {
    throw new AuthApiError(extractMessage(payload, fallbackMessage), response.status)
  }

  if (isRecord(payload) && payload.Success === false) {
    throw new AuthApiError(extractMessage(payload, fallbackMessage), 400)
  }

  return extractMessage(payload, fallbackMessage)
}

export async function fetchRequestTransferReasonCodes(
  session: AuthSession,
): Promise<RequestTransferReasonCode[]> {
  const response = await fetch(`${session.domain}/api/StoreRequest/GetReasonCode`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${session.token}`,
    },
  })

  const payload = (await response.json().catch(() => null)) as unknown

  if (!response.ok) {
    throw new AuthApiError(
      extractMessage(payload, 'Unable to load reason codes.'),
      response.status,
    )
  }

  if (!isRecord(payload)) {
    throw new AuthApiError('The reason code response was invalid.', 500)
  }

  const rawItems = Array.isArray(payload.Result) ? payload.Result : []

  return rawItems
    .map(mapReasonCode)
    .filter((item): item is RequestTransferReasonCode => item !== null)
}

export async function approveRequestTransfer(
  session: AuthSession,
  input: RequestTransferActionInput,
): Promise<string> {
  return postRequestTransferAction(
    session,
    '/api/StoreRequest/Approve',
    input,
    'Request transfer approved successfully.',
  )
}

export async function cancelRequestTransfer(
  session: AuthSession,
  input: RequestTransferActionInput,
): Promise<string> {
  return postRequestTransferAction(
    session,
    '/api/StoreRequest/Cancel',
    input,
    'Request transfer cancelled successfully.',
  )
}
