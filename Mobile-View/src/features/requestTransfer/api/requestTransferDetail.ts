import { AuthApiError } from '../../auth/api/login'
import type { AuthSession } from '../../auth/types'

type UnknownRecord = Record<string, unknown>

export type RequestTransferHeader = {
  id: number
  requestNumber: string
  documentType: string
  documentTypeDescription: string
  documentDate: string
  property: string
  propertyDescription: string
  location: string
  locationDescription: string
  department: string
  departmentDescription: string
  status: string
  reStatus: string
  totalQty: number
  expectedDate: string
  totalCost: number
  currencyCode: string
  priority: string
  requestedBy: string
  requestedByName: string
  description: string
  createdBy: string
  createdOn: string
  comment: string
}

export type RequestTransferDetailItem = {
  id: number
  requestNumber: string
  lineItem: number
  materialCode: string
  materialDescription: string
  lineDescription: string
  fromWarehouse: string
  toWarehouse: string
  quantity: number
  unit: string
  openQuantity: number
  receiptQuantity: number
  expectedPrice: number
  totalExpectCost: number
  costCode: string
  remark: string
  reStatus: string
  status: string
}

export type RequestTransferApproval = {
  id: number
  approveLevel: number
  approverName: string
  branch: string
  status: string
  approvedDate: string
  note: string
}

export type RequestTransferDetail = {
  header: RequestTransferHeader
  items: RequestTransferDetailItem[]
  approvals: RequestTransferApproval[]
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

function firstNumber(raw: UnknownRecord, keys: string[]) {
  for (const key of keys) {
    const value = raw[key]

    if (typeof value === 'number') {
      return value
    }
  }

  return 0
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

function mapHeader(raw: unknown): RequestTransferHeader {
  if (!isRecord(raw)) {
    throw new AuthApiError('The request transfer header was invalid.', 500)
  }

  const header = isRecord(raw.Header) ? raw.Header : raw

  return {
    id: asNumber(header.ID) || asNumber(raw.ID),
    requestNumber: firstString(header, ['RequestNumber', 'DocumentNo', 'RequestNo']),
    documentType: firstString(header, ['DocumentType', 'DocType', 'PropertyType']),
    documentTypeDescription: firstString(header, [
      'DocumentTypeDescription',
      'DocumentTypeDesc',
      'TypeDescription',
      'TypeDesc',
    ]),
    documentDate: firstString(header, ['DocumentDate', 'RequestDate', 'CreatedOn']),
    property: asString(header.Property),
    propertyDescription: firstString(header, [
      'PropertyDescription',
      'PropertyDesc',
      'PlantDescription',
      'CompanyDescription',
    ]),
    location: firstString(header, ['Location', 'Branch']),
    locationDescription: firstString(header, [
      'LocationDescription',
      'LocationDesc',
      'BranchDescription',
      'BranchDesc',
    ]),
    department: asString(header.Department),
    departmentDescription: firstString(header, [
      'DepartmentDescription',
      'DepartmentDesc',
    ]),
    status: asString(header.Status),
    reStatus: asString(header.ReStatus),
    totalQty: asNumber(header.TotalQty),
    expectedDate: firstString(header, ['ExtectedDate', 'ExpectedDate', 'RequireDate']),
    totalCost: firstNumber(header, [
      'TotalCost',
      'TotalAmount',
      'TotalEstimateCost',
      'TotalExpectCost',
      'BaseAmount',
      'BaseAmountAcc',
      'Amount',
    ]),
    currencyCode: firstString(header, ['CurrencyCode', 'Currency']),
    priority: asString(header.Priority),
    requestedBy: asString(header.RequestedBy),
    requestedByName: firstString(header, [
      'RequestedByName',
      'RequesterName',
      'CreatedBy',
    ]),
    description: asString(header.Description),
    createdBy: asString(header.CreatedBy),
    createdOn: asString(header.CreatedOn),
    comment: asString(header.Comment),
  }
}

function mapItem(raw: unknown): RequestTransferDetailItem | null {
  if (!isRecord(raw)) {
    return null
  }

  return {
    id: asNumber(raw.ID),
    requestNumber: asString(raw.RequestNumber),
    lineItem: asNumber(raw.LineItem) || asNumber(raw.LineNumber),
    materialCode: asString(raw.MaterialCode),
    materialDescription: asString(raw.MaterialDescription),
    lineDescription: asString(raw.LineDescription),
    fromWarehouse: firstString(raw, ['FromWarehouse', 'SrcWarehouse']),
    toWarehouse: firstString(raw, ['ToWarehouse', 'DesWarehouse']),
    quantity: asNumber(raw.Quantity),
    unit: firstString(raw, ['Unit', 'BaseUnit']),
    openQuantity: asNumber(raw.OpenQuantity) || asNumber(raw.OpenQty),
    receiptQuantity: asNumber(raw.ReceiptQuantity) || asNumber(raw.ReceiptQty),
    expectedPrice: asNumber(raw.ExpectedPrice),
    totalExpectCost: firstNumber(raw, [
      'TotalExpectCost',
      'TotalCost',
      'SubTotal',
      'Subtotal',
      'BaseAmount',
      'Amount',
    ]),
    costCode: firstString(raw, ['CostCode', 'CostCenter']),
    remark: asString(raw.Remark),
    reStatus: asString(raw.ReStatus),
    status: asString(raw.Status),
  }
}

function mapApproval(raw: unknown): RequestTransferApproval | null {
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

export async function fetchRequestTransferDetail(
  session: AuthSession,
  requestNumber: string,
  documentType: string,
): Promise<RequestTransferDetail> {
  const detailPaths = ['/api/StoreRequest/Get']
  let lastError: AuthApiError | null = null

  for (const detailPath of detailPaths) {
    const url = new URL(detailPath, `${session.domain}/`)
    url.searchParams.set('requestNumber', requestNumber)
    url.searchParams.set('doctype', documentType)

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${session.token}`,
      },
    })

    const payload = (await response.json().catch(() => null)) as unknown

    if (!response.ok) {
      lastError = new AuthApiError(
        extractMessage(payload, 'Unable to load request transfer detail.'),
        response.status,
      )
      continue
    }

    if (!isRecord(payload) || !isRecord(payload.Result)) {
      lastError = new AuthApiError('The request transfer detail response was invalid.', 500)
      continue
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
        .filter((item): item is RequestTransferDetailItem => item !== null),
      approvals: rawApprovals
        .map(mapApproval)
        .filter((item): item is RequestTransferApproval => item !== null),
    }
  }

  throw lastError ?? new AuthApiError('Unable to load request transfer detail.', 500)
}
