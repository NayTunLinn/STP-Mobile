import { AuthApiError } from '../../auth/api/login'
import type { AuthSession } from '../../auth/types'

type UnknownRecord = Record<string, unknown>

export type AssetTransferHeader = {
  id: number
  documentNo: string
  requestNumber: string
  transactionReference: string
  property: string
  branch: string
  branchName: string
  documentType: string
  documentTypeDescription: string
  documentDate: string
  description: string
  status: string
  reStatus: string
  totalQty: number
  totalAmount: number
  createdBy: string
  createdByName: string
  createdOn: string
  reason: string
  reasonDescription: string
  comment: string
}

export type AssetTransferDetailItem = {
  lineItem: number
  transactionReference: string
  srcAssetCode: string
  srcAssetDescription: string
  srcBranch: string
  srcBranchDescription: string
  srcWarehouse: string
  srcWarehouseDescription: string
  srcDepartment: string
  srcDepartmentDescription: string
  srcTagNumber: string
  srcMapAddress: string
  desAssetCode: string
  desAssetDescription: string
  desBranch: string
  desBranchDescription: string
  desWarehouse: string
  desWarehouseDescription: string
  desDepartment: string
  desDepartmentDescription: string
  desTagNumber: string
  desMapAddress: string
  assetAcquisitionCost: number
  status: string
  reStatus: string
}

export type AssetTransferApproval = {
  id: number
  approveLevel: number
  approverName: string
  branch: string
  status: string
  approvedDate: string
  note: string
}

export type AssetTransferDetail = {
  header: AssetTransferHeader
  items: AssetTransferDetailItem[]
  approvals: AssetTransferApproval[]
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

function mapHeader(raw: UnknownRecord): AssetTransferHeader {
  const header = isRecord(raw.Header) ? raw.Header : raw

  return {
    id: asNumber(header.ID) || asNumber(raw.ID),
    documentNo: firstString(raw, ['DocumentNo', 'RequestNumber', 'TransactionReference']),
    requestNumber: firstString(raw, ['RequestNumber', 'DocumentNo', 'TransactionReference']),
    transactionReference: firstString(raw, [
      'TransactionReference',
      'RequestNumber',
      'DocumentNo',
    ]),
    property: firstString(raw, ['Property', 'CompanyCode']) || asString(header.Property),
    branch: firstString(raw, ['Branch', 'Location']) || asString(header.Branch),
    branchName: firstString(raw, ['BranchName', 'BranchDescription']),
    documentType: firstString(raw, ['DocumentType', 'Type']) || asString(header.DocumentType),
    documentTypeDescription: firstString(raw, [
      'DocumentTypeDescription',
      'TypeDescription',
    ]),
    documentDate:
      firstString(raw, ['DocumentDate', 'Date']) || asString(header.DocumentDate),
    description: asString(raw.Description) || asString(header.Description),
    status: asString(raw.Status) || asString(header.Status),
    reStatus: asString(raw.ReStatus) || asString(header.ReStatus),
    totalQty: asNumber(raw.TotalQty) || asNumber(raw.Total) || asNumber(header.TotalQty),
    totalAmount: asNumber(raw.TotalAmount) || asNumber(raw.TotalCost) || asNumber(header.TotalAmount),
    createdBy: asString(raw.CreatedBy) || asString(header.CreatedBy),
    createdByName: asString(raw.CreatedByName),
    createdOn: asString(raw.CreatedOn) || asString(header.CreatedOn),
    reason: asString(raw.Reason) || asString(header.Reason),
    reasonDescription: asString(raw.ReasonDescription) || asString(header.ReasonDescription),
    comment: asString(raw.Comment) || asString(header.Comment),
  }
}

function mapItem(raw: unknown): AssetTransferDetailItem | null {
  if (!isRecord(raw)) {
    return null
  }

  return {
    lineItem: asNumber(raw.LineItem) || asNumber(raw.LineNumber),
    transactionReference: asString(raw.TransactionReference),
    srcAssetCode: asString(raw.SrcAssetCode),
    srcAssetDescription: asString(raw.SrcAssetDescription),
    srcBranch: asString(raw.SrcBranch),
    srcBranchDescription: asString(raw.SrcBranchDescription),
    srcWarehouse: asString(raw.SrcWarehouse),
    srcWarehouseDescription: asString(raw.SrcWarehouseDescription),
    srcDepartment: asString(raw.SrcDepartmentCD),
    srcDepartmentDescription: asString(raw.SrcDepartmentDescription),
    srcTagNumber: asString(raw.SrcTagNbr),
    srcMapAddress: asString(raw.SrcMapAdr),
    desAssetCode: asString(raw.DesAssetCode),
    desAssetDescription: asString(raw.DesAssetDescription),
    desBranch: asString(raw.DesBranch),
    desBranchDescription: asString(raw.DesBranchDescription),
    desWarehouse: asString(raw.DesWarehouse),
    desWarehouseDescription: asString(raw.DesWarehouseDescription),
    desDepartment: asString(raw.DesDepartmentCD),
    desDepartmentDescription: asString(raw.DesDepartmentDescription),
    desTagNumber: asString(raw.DesTagNbr),
    desMapAddress: asString(raw.DesMapAdr),
    assetAcquisitionCost: asNumber(raw.AssetAquistionCost),
    status: asString(raw.Status),
    reStatus: asString(raw.ReStatus),
  }
}

function mapApproval(raw: unknown): AssetTransferApproval | null {
  if (!isRecord(raw)) {
    return null
  }

  return {
    id: asNumber(raw.ID),
    approveLevel: asNumber(raw.ApproveLevel),
    approverName: asString(raw.ApproverName).trim(),
    branch: asString(raw.Branch),
    status: asString(raw.Status),
    approvedDate: asString(raw.ApprovedDate),
    note: asString(raw.ApproverNote),
  }
}

export async function fetchAssetTransferDetail(
  session: AuthSession,
  requestNumber: string,
): Promise<AssetTransferDetail> {
  const url = new URL('/api/AssetTransferApp/Get', `${session.domain}/`)
  url.searchParams.set('RequestNumber', requestNumber)

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${session.token}`,
    },
  })

  const payload = (await response.json().catch(() => null)) as unknown

  if (!response.ok) {
    throw new AuthApiError(
      extractMessage(payload, 'Unable to load asset transfer detail.'),
      response.status,
    )
  }

  if (!isRecord(payload) || !isRecord(payload.Result)) {
    throw new AuthApiError('The asset transfer detail response was invalid.', 500)
  }

  const result = payload.Result
  const rawItems = Array.isArray(result.ListItem)
    ? result.ListItem
    : Array.isArray(result.Items)
      ? result.Items
      : []
  const rawApprovals = Array.isArray(result.ListApproval)
    ? result.ListApproval
    : Array.isArray(result.Approvals)
      ? result.Approvals
      : []

  return {
    header: mapHeader(result),
    items: rawItems
      .map(mapItem)
      .filter((item): item is AssetTransferDetailItem => item !== null),
    approvals: rawApprovals
      .map(mapApproval)
      .filter((item): item is AssetTransferApproval => item !== null),
  }
}
