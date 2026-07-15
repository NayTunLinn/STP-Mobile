import { AuthApiError } from '../../auth/api/login'
import type { AuthSession } from '../../auth/types'

type UnknownRecord = Record<string, unknown>

export type PurchaseRequestHeader = {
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
  propertyType: string
  status: string
  reStatus: string
  totalQty: number
  expectedDate: string
  totalCost: number
  currencyCode: string
  currencyDescription: string
  priority: string
  priorityDescription: string
  requestedBy: string
  requestedByName: string
  assignedTo: string
  assignedToName: string
  project: string
  description: string
  baseAmount: number
  createdBy: string
  createdOn: string
  comment: string
}

export type PurchaseRequestDetailItem = {
  id: number
  requestNumber: string
  lineItem: number
  property: string
  location: string
  fromWarehouse: string
  materialCode: string
  materialDescription: string
  lineDescription: string
  materialType: string
  materialGroup: string
  materialClass: string
  baseUnit: string
  quantity: number
  unit: string
  currentStock: number
  openQuantity: number
  receiptQuantity: number
  quantityReply: number
  expectedPrice: number
  expectedDate: string
  actualPrice: number
  actualDate: string
  refReply: string
  totalExpectCost: number
  promisedDate: string
  remark: string
  reStatus: string
  status: string
  attachment: string
  budgetLine: string
  budgetAccount: string
  accountGroup: string
  costCode: string
  projectTask: string
  unitCode: string
  boq: string
  assetCode: string
  vtCode: string
  wtCode: string
  isWHVendorDeduable: boolean
}

export type PurchaseRequestApproval = {
  id: number
  approveLevel: number
  approverName: string
  branch: string
  status: string
  approvedDate: string
  note: string
}

export type BiddingComparison = {
  id: number
  requestNumber: string
  prNumber: string
  lineItem: number
  lineDisplay: string
  materialCode: string
  materialDescription: string
  requestQty: number | null
  unit: string
  unitPriceRequest: number | null
  reason: string
  priceSelected: number | null
  priceTotalSelected: number | null
  contactPerson: string
  vendorAddress: string
  phoneNumber: string
  vendorControl: string
  attachment: string
  isActive: boolean
}

export type PurchaseRequestDetail = {
  header: PurchaseRequestHeader
  items: PurchaseRequestDetailItem[]
  approvals: PurchaseRequestApproval[]
  vendorRecommendation: string
  biddingComparisons: BiddingComparison[]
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

function asNullableNumber(value: unknown) {
  return typeof value === 'number' ? value : null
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

function mapHeader(raw: unknown): PurchaseRequestHeader {
  if (!isRecord(raw)) {
    throw new AuthApiError('The purchase request header was invalid.', 500)
  }

  return {
    id: asNumber(raw.ID),
    requestNumber: asString(raw.RequestNumber),
    documentType: asString(raw.DocumentType),
    documentTypeDescription: firstString(raw, [
      'DocumentTypeDescription',
      'DocumentTypeDesc',
      'PropertyTypeDescription',
      'PropertyTypeDesc',
      'TypeDescription',
      'TypeDesc',
    ]),
    documentDate: asString(raw.DocumentDate),
    property: asString(raw.Property),
    propertyDescription: firstString(raw, [
      'PropertyDescription',
      'PropertyDesc',
      'PlantDescription',
      'PlantDesc',
      'CompanyDescription',
      'CompanyDesc',
    ]),
    location: asString(raw.Location),
    locationDescription: firstString(raw, [
      'LocationDescription',
      'LocationDesc',
      'BranchDescription',
      'BranchDesc',
    ]),
    department: asString(raw.Department),
    departmentDescription: firstString(raw, [
      'DepartmentDescription',
      'DepartmentDesc',
    ]),
    propertyType: asString(raw.PropertyType),
    status: asString(raw.Status),
    reStatus: asString(raw.ReStatus),
    totalQty: asNumber(raw.TotalQty),
    expectedDate: asString(raw.ExtectedDate) || asString(raw.ExpectedDate),
    totalCost: asNumber(raw.TotalCost),
    currencyCode: asString(raw.CurrencyCode),
    currencyDescription: firstString(raw, ['CurrencyDescription', 'CurrencyDesc']),
    priority: asString(raw.Priority),
    priorityDescription: firstString(raw, ['PriorityDescription', 'PriorityDesc']),
    requestedBy: asString(raw.RequestedBy),
    requestedByName: firstString(raw, [
      'RequestedByName',
      'RequestedName',
      'RequesterName',
      'CreatedBy',
    ]),
    assignedTo: asString(raw.AssignedTo),
    assignedToName: firstString(raw, ['AssignedToName', 'AssignedName']),
    project: asString(raw.Project),
    description: asString(raw.Description),
    baseAmount: asNumber(raw.BaseAmount),
    createdBy: asString(raw.CreatedBy),
    createdOn: asString(raw.CreatedOn),
    comment: asString(raw.Comment),
  }
}

function mapItem(raw: unknown): PurchaseRequestDetailItem | null {
  if (!isRecord(raw)) {
    return null
  }

  return {
    id: asNumber(raw.ID),
    requestNumber: asString(raw.RequestNumber),
    lineItem: asNumber(raw.LineItem),
    property: asString(raw.Property),
    location: asString(raw.Location),
    fromWarehouse: asString(raw.FromWarehouse),
    materialCode: asString(raw.MaterialCode),
    materialDescription: asString(raw.MaterialDescription),
    lineDescription: asString(raw.LineDescription),
    materialType: asString(raw.MaterialType),
    materialGroup: asString(raw.MaterialGroup),
    materialClass: asString(raw.MaterialClass),
    baseUnit: asString(raw.BaseUnit),
    quantity: asNumber(raw.Quantity),
    unit: asString(raw.Unit),
    currentStock: asNumber(raw.CurrentStock),
    openQuantity: asNumber(raw.OpenQuantity),
    receiptQuantity: asNumber(raw.ReceiptQuantity),
    quantityReply: asNumber(raw.QuantityReply),
    expectedPrice: asNumber(raw.ExpectedPrice),
    expectedDate: asString(raw.ExpectedDate),
    actualPrice: asNumber(raw.ActualPrice),
    actualDate: asString(raw.ActualDate),
    refReply: asString(raw.RefReply),
    totalExpectCost: asNumber(raw.TotalExpectCost),
    promisedDate: asString(raw.PromisedDate),
    remark: asString(raw.Remark),
    reStatus: asString(raw.ReStatus),
    status: asString(raw.Status),
    attachment: asString(raw.Attachment),
    budgetLine: asString(raw.BudgetLine),
    budgetAccount: asString(raw.BudgetAccount),
    accountGroup: asString(raw.AccountGroup),
    costCode: asString(raw.CostCode),
    projectTask: asString(raw.ProjectTask),
    unitCode: asString(raw.UnitCode),
    boq: asString(raw.BOQ),
    assetCode: asString(raw.AssetCode),
    vtCode: asString(raw.VTCode),
    wtCode: asString(raw.WTCode),
    isWHVendorDeduable: Boolean(raw.IsWHVendorDeduable),
  }
}

function mapApproval(raw: unknown): PurchaseRequestApproval | null {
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

function mapBiddingComparison(raw: unknown): BiddingComparison | null {
  if (!isRecord(raw)) {
    return null
  }

  return {
    id: asNumber(raw.ID),
    requestNumber: asString(raw.RequestNumber),
    prNumber: asString(raw.PRNumber),
    lineItem: asNumber(raw.LineItem),
    lineDisplay: asString(raw.LineDisplay),
    materialCode: asString(raw.MaterialCode),
    materialDescription: asString(raw.MaterialDescription),
    requestQty: asNullableNumber(raw.RequestQty),
    unit: asString(raw.Unit),
    unitPriceRequest: asNullableNumber(raw.UnitPriceRequest),
    reason: asString(raw.Reason),
    priceSelected: asNullableNumber(raw.PriceSelected),
    priceTotalSelected: asNullableNumber(raw.PriceTotalSelected),
    contactPerson: asString(raw.ContactPerson),
    vendorAddress: asString(raw.VendorAddress),
    phoneNumber: asString(raw.PhoneNumber),
    vendorControl: asString(raw.VendorControl),
    attachment: asString(raw.Attachment),
    isActive: Boolean(raw.IsActive),
  }
}

export async function fetchPurchaseRequestDetail(
  session: AuthSession,
  requestNumber: string,
  documentType: string,
): Promise<PurchaseRequestDetail> {
  const url = new URL('/api/PurchaseRequestApp/Get', `${session.domain}/`)
  url.searchParams.set('RequestNumber', requestNumber)
  url.searchParams.set('docType', documentType)

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${session.token}`,
    },
  })

  const payload = (await response.json().catch(() => null)) as unknown

  if (!response.ok) {
    throw new AuthApiError(
      extractMessage(payload, 'Unable to load purchase request detail.'),
      response.status,
    )
  }

  if (!isRecord(payload) || !isRecord(payload.Result)) {
    throw new AuthApiError('The purchase request detail response was invalid.', 500)
  }

  const result = payload.Result
  const rawItems = Array.isArray(result.ListItem) ? result.ListItem : []
  const rawApprovals = Array.isArray(result.ListApproval) ? result.ListApproval : []
  const rawBiddingComparisons = Array.isArray(result.BiddingComparisons)
    ? result.BiddingComparisons
    : []

  return {
    header: mapHeader(result.Header),
    items: rawItems
      .map(mapItem)
      .filter((item): item is PurchaseRequestDetailItem => item !== null),
    approvals: rawApprovals
      .map(mapApproval)
      .filter((item): item is PurchaseRequestApproval => item !== null),
    vendorRecommendation: asString(result.VendorRecommendation),
    biddingComparisons: rawBiddingComparisons
      .map(mapBiddingComparison)
      .filter((item): item is BiddingComparison => item !== null),
  }
}
