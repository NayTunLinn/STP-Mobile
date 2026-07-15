import { AuthApiError } from '../../auth/api/login'
import type { AuthSession } from '../../auth/types'

type UnknownRecord = Record<string, unknown>

export type AssetTransferReasonCode = {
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

function mapReasonCode(raw: unknown): AssetTransferReasonCode | null {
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

export async function fetchAssetTransferReasonCodes(
  session: AuthSession,
): Promise<AssetTransferReasonCode[]> {
  const response = await fetch(`${session.domain}/api/AssetTransferApp/GetReasonCode`, {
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
    .filter((item): item is AssetTransferReasonCode => item !== null)
}

export async function approveAssetTransfer(
  session: AuthSession,
  input: { requestNumber: string; note: string },
): Promise<string> {
  const response = await fetch(`${session.domain}/api/AssetTransferApp/Approve`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${session.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      RequestNumber: input.requestNumber,
      Note: input.note,
    }),
  })

  const payload = (await response.json().catch(() => null)) as unknown

  if (!response.ok) {
    throw new AuthApiError(
      extractMessage(payload, 'Unable to approve this asset transfer.'),
      response.status,
    )
  }

  if (isRecord(payload) && payload.Success === false) {
    throw new AuthApiError(
      extractMessage(payload, 'Unable to approve this asset transfer.'),
      400,
    )
  }

  return extractMessage(payload, 'Asset transfer approved successfully.')
}

export async function cancelAssetTransfer(
  session: AuthSession,
  input: { requestNumber: string; reasonCode: string; comment: string },
): Promise<string> {
  const response = await fetch(`${session.domain}/api/AssetTransferApp/Cancel`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${session.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      RequestNumber: input.requestNumber,
      ReasonCode: input.reasonCode,
      Comment: input.comment,
      Note: '',
    }),
  })

  const payload = (await response.json().catch(() => null)) as unknown

  if (!response.ok) {
    throw new AuthApiError(
      extractMessage(payload, 'Unable to cancel this asset transfer.'),
      response.status,
    )
  }

  if (isRecord(payload) && payload.Success === false) {
    throw new AuthApiError(
      extractMessage(payload, 'Unable to cancel this asset transfer.'),
      400,
    )
  }

  return extractMessage(payload, 'Asset transfer cancelled successfully.')
}
