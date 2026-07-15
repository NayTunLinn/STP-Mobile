import { AuthApiError } from '../../auth/api/login'
import type { AuthSession } from '../../auth/types'

type UnknownRecord = Record<string, unknown>

export type InventoryApprovalListItem = {
  id: number
  requestNumber: string
  documentType: string
  property: string
  location: string
  reStatus: string
}

export type InventoryApprovalListResponse = {
  total: number
  result: InventoryApprovalListItem[]
  message: string
}

export type InventoryApprovalHeader = {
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

export type InventoryApprovalDetailItem = {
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

export type InventoryApproval = {
  id: number
  approveLevel: number
  approverName: string
  branch: string
  status: string
  approvedDate: string
  note: string
}

export type InventoryApprovalDetail = {
  header: InventoryApprovalHeader
  items: InventoryApprovalDetailItem[]
  approvals: InventoryApproval[]
}

export type InventoryReasonCode = {
  reasonCode: string
  description: string
  indicator: string
}

export type InventoryActionInput = {
  companyCode: string
  branch: string
  documentNo: string
  requestNumber: string
  documentType: string
  reasonCode?: string
  comment?: string
  note?: string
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

function firstNumber(raw: UnknownRecord, keys: string[]) {
  for (const key of keys) {
    const value = raw[key]

    if (typeof value === 'number') {
      return value
    }
  }

  return 0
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

function mapListItem(raw: unknown): InventoryApprovalListItem | null {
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

function mapHeader(raw: unknown): InventoryApprovalHeader {
  if (!isRecord(raw)) {
    throw new AuthApiError('The approval header was invalid.', 500)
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

function mapDetailItem(raw: unknown): InventoryApprovalDetailItem | null {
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

function mapApproval(raw: unknown): InventoryApproval | null {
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

function mapReasonCode(raw: unknown): InventoryReasonCode | null {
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

export async function fetchPendingInventoryApprovals(
  session: AuthSession,
  basePath: string,
  fallbackName: string,
): Promise<InventoryApprovalListResponse> {
  const url = new URL(`${basePath}/GetPendingApproval`, `${session.domain}/`)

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
      extractMessage(payload, `Unable to load pending ${fallbackName}.`),
      response.status,
    )
  }

  if (!isRecord(payload)) {
    throw new AuthApiError(`The ${fallbackName} response was invalid.`, 500)
  }

  const rawItems = Array.isArray(payload.Result) ? payload.Result : []

  return {
    total: asNumber(payload.Total, rawItems.length),
    result: rawItems
      .map(mapListItem)
      .filter((item): item is InventoryApprovalListItem => item !== null),
    message: extractMessage(payload, ''),
  }
}

export async function fetchInventoryApprovalDetail(
  session: AuthSession,
  basePath: string,
  requestNumber: string,
  documentType: string,
  fallbackName: string,
): Promise<InventoryApprovalDetail> {
  const url = new URL(`${basePath}/Get`, `${session.domain}/`)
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
    throw new AuthApiError(
      extractMessage(payload, `Unable to load ${fallbackName} detail.`),
      response.status,
    )
  }

  if (!isRecord(payload) || !isRecord(payload.Result)) {
    throw new AuthApiError(`The ${fallbackName} detail response was invalid.`, 500)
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
      .map(mapDetailItem)
      .filter((item): item is InventoryApprovalDetailItem => item !== null),
    approvals: rawApprovals
      .map(mapApproval)
      .filter((item): item is InventoryApproval => item !== null),
  }
}

export async function fetchInventoryReasonCodes(
  session: AuthSession,
  basePath: string,
): Promise<InventoryReasonCode[]> {
  const response = await fetch(`${session.domain}${basePath}/GetReasonCode`, {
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
    .filter((item): item is InventoryReasonCode => item !== null)
}

async function postInventoryAction(
  session: AuthSession,
  basePath: string,
  actionName: 'Approve' | 'Cancel',
  input: InventoryActionInput,
  fallbackMessage: string,
) {
  const response = await fetch(`${session.domain}${basePath}/${actionName}`, {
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

export function approveInventoryApproval(
  session: AuthSession,
  basePath: string,
  input: InventoryActionInput,
  fallbackMessage: string,
) {
  return postInventoryAction(session, basePath, 'Approve', input, fallbackMessage)
}

export function cancelInventoryApproval(
  session: AuthSession,
  basePath: string,
  input: InventoryActionInput,
  fallbackMessage: string,
) {
  return postInventoryAction(session, basePath, 'Cancel', input, fallbackMessage)
}

export async function fetchInventoryPrintPdf(
  session: AuthSession,
  basePath: string,
  requestNumber: string,
  documentType: string,
): Promise<Blob> {
  const url = new URL(`${basePath}/PrintView`, `${session.domain}/`)
  url.searchParams.set('requestNumber', requestNumber)
  url.searchParams.set('doctype', documentType)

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
