import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import logoImage from '../../../assets/sathapana-logo.jpg'
import { useAuth } from '../../auth/context/useAuth'
import {
  fetchPendingAssetTransfers,
  type AssetTransferItem,
} from '../../assetTransfer/api/assetTransfers'
import {
  fetchPendingPurchaseRequests,
  type PurchaseRequestItem,
} from '../../purchaseRequest/api/purchaseRequests'
import {
  fetchPendingMaterialAdjustments,
  type MaterialAdjustmentItem,
} from '../../materialAdjustment/api/materialAdjustments'
import {
  fetchPendingMaterialTransfers,
  type MaterialTransferItem,
} from '../../materialTransfer/api/materialTransfers'
import {
  fetchPendingRequestTransfers,
  type RequestTransferItem,
} from '../../requestTransfer/api/requestTransfers'
import { consumeDashboardApprovalsChanged } from '../utils/approvalRefresh'

type DashboardSection =
  | 'purchaseRequests'
  | 'assetTransfers'
  | 'requestTransfers'
  | 'materialTransfers'
  | 'materialAdjustments'

type DashboardApprovalData = {
  purchaseRequests: PurchaseRequestItem[]
  purchaseRequestTotal: number
  assetTransfers: AssetTransferItem[]
  assetTransferTotal: number
  requestTransfers: RequestTransferItem[]
  requestTransferTotal: number
  materialTransfers: MaterialTransferItem[]
  materialTransferTotal: number
  materialAdjustments: MaterialAdjustmentItem[]
  materialAdjustmentTotal: number
}

const dashboardApprovalRequests = new Map<string, Promise<DashboardApprovalData>>()

function getDashboardRequestKey(session: NonNullable<ReturnType<typeof useAuth>['session']>) {
  return `${session.domain}|${session.token}`
}

function loadDashboardApprovals(
  session: NonNullable<ReturnType<typeof useAuth>['session']>,
  forceRefresh = false,
) {
  const requestKey = getDashboardRequestKey(session)

  if (forceRefresh) {
    dashboardApprovalRequests.delete(requestKey)
  }

  const existingRequest = dashboardApprovalRequests.get(requestKey)

  if (existingRequest) {
    return existingRequest
  }

  const request = Promise.all([
    fetchPendingPurchaseRequests(session),
    fetchPendingAssetTransfers(session),
    fetchPendingRequestTransfers(session),
    fetchPendingMaterialTransfers(session),
    fetchPendingMaterialAdjustments(session),
  ])
    .then(([
      purchaseRequestResponse,
      assetTransferResponse,
      requestTransferResponse,
      materialTransferResponse,
      materialAdjustmentResponse,
    ]) => ({
      purchaseRequests: purchaseRequestResponse.result,
      purchaseRequestTotal: purchaseRequestResponse.total,
      assetTransfers: assetTransferResponse.result,
      assetTransferTotal: assetTransferResponse.total,
      requestTransfers: requestTransferResponse.result,
      requestTransferTotal: requestTransferResponse.total,
      materialTransfers: materialTransferResponse.result,
      materialTransferTotal: materialTransferResponse.total,
      materialAdjustments: materialAdjustmentResponse.result,
      materialAdjustmentTotal: materialAdjustmentResponse.total,
    }))
    .catch((error: unknown) => {
      dashboardApprovalRequests.delete(requestKey)
      throw error
    })

  dashboardApprovalRequests.set(requestKey, request)

  return request
}

function LogoutIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="logout-icon">
      <path d="M10 7H6.5A1.5 1.5 0 0 0 5 8.5v7A1.5 1.5 0 0 0 6.5 17H10" />
      <path d="M13 8.5 17 12l-4 3.5" />
      <path d="M16.5 12H9" />
    </svg>
  )
}

function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="metric-icon metric-icon-green">
      <circle cx="9" cy="19" r="1.5" />
      <circle cx="17" cy="19" r="1.5" />
      <path d="M4 5h2l2.5 9h8.5l2-6H7.5" />
    </svg>
  )
}

function AssetTransferIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="metric-icon metric-icon-green">
      <path d="M7 7h10" />
      <path d="M14 4l3 3-3 3" />
      <path d="M17 17H7" />
      <path d="M10 14l-3 3 3 3" />
    </svg>
  )
}

function RequestTransferIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="metric-icon metric-icon-green">
      <path d="M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" />
      <path d="M8 9h8" />
      <path d="M8 13h5" />
      <path d="m15 15 2 2 3-4" />
    </svg>
  )
}

function FilterIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="filter-icon">
      <path d="M4 6h16" />
      <path d="M8 12h8" />
      <path d="M11 18h2" />
    </svg>
  )
}

function ChevronRightIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="list-chevron">
      <path d="m9 6 6 6-6 6" />
    </svg>
  )
}

function getAccessCompany(
  session: ReturnType<typeof useAuth>['session'],
): { plant: string; description: string } | null {
  const companies = session?.user.accessCompanies

  if (!Array.isArray(companies) || typeof companies[0] !== 'object' || companies[0] === null) {
    return null
  }

  const company = companies[0] as Record<string, unknown>
  const plant = typeof company.Plant === 'string' ? company.Plant : ''
  const description =
    typeof company.Description === 'string' ? company.Description : ''

  if (!plant && !description) {
    return null
  }

  return {
    plant,
    description,
  }
}

export function DashboardPage() {
  const navigate = useNavigate()
  const { logout, session } = useAuth()
  const [purchaseRequests, setPurchaseRequests] = useState<PurchaseRequestItem[]>([])
  const [purchaseRequestTotal, setPurchaseRequestTotal] = useState(0)
  const [assetTransfers, setAssetTransfers] = useState<AssetTransferItem[]>([])
  const [assetTransferTotal, setAssetTransferTotal] = useState(0)
  const [requestTransfers, setRequestTransfers] = useState<RequestTransferItem[]>([])
  const [requestTransferTotal, setRequestTransferTotal] = useState(0)
  const [materialTransfers, setMaterialTransfers] = useState<MaterialTransferItem[]>([])
  const [materialTransferTotal, setMaterialTransferTotal] = useState(0)
  const [materialAdjustments, setMaterialAdjustments] = useState<MaterialAdjustmentItem[]>([])
  const [materialAdjustmentTotal, setMaterialAdjustmentTotal] = useState(0)
  const [activeSection, setActiveSection] = useState<DashboardSection>('purchaseRequests')
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const accessCompany = getAccessCompany(session)

  useEffect(() => {
    let active = true

    async function loadDashboardData() {
      if (!session) {
        return
      }

      try {
        const shouldForceRefresh = consumeDashboardApprovalsChanged()
        setIsLoading(true)
        setLoadError('')
        const response = await loadDashboardApprovals(session, shouldForceRefresh)

        if (!active) {
          return
        }

        setPurchaseRequests(response.purchaseRequests)
        setPurchaseRequestTotal(response.purchaseRequestTotal)
        setAssetTransfers(response.assetTransfers)
        setAssetTransferTotal(response.assetTransferTotal)
        setRequestTransfers(response.requestTransfers)
        setRequestTransferTotal(response.requestTransferTotal)
        setMaterialTransfers(response.materialTransfers)
        setMaterialTransferTotal(response.materialTransferTotal)
        setMaterialAdjustments(response.materialAdjustments)
        setMaterialAdjustmentTotal(response.materialAdjustmentTotal)
      } catch (error) {
        if (!active) {
          return
        }

        setLoadError(
          error instanceof Error
            ? error.message
            : 'Unable to load dashboard approvals.',
        )
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    void loadDashboardData()

    return () => {
      active = false
    }
  }, [session])

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <main className="mobile-shell">
      <header className="mobile-topbar">
        <div className="brand-mark" aria-hidden="true">
          <img src={logoImage} alt="" className="brand-mark-image brand-mark-image-full" />
        </div>

        <div className="topbar-actions">
          <button type="button" className="logout-link" onClick={handleLogout}>
            <LogoutIcon />
          </button>
        </div>
      </header>

      <div className="mobile-page">
        <section className="office-card">
          {accessCompany ? (
            <div>
              {accessCompany.plant ? (
                <h1 className="office-title">{accessCompany.plant}</h1>
              ) : null}
              {accessCompany.description ? (
                <p className="office-subtitle">{accessCompany.description}</p>
              ) : null}
            </div>
          ) : (
            <div>
              <p className="office-subtitle">No access company returned.</p>
            </div>
          )}
        </section>

        <section className="stat-strip" aria-label="Purchase request summary">
          {isLoading ? (
            <>
              <article className="stat-card stat-card-mint skeleton-card">
                <span className="skeleton-block skeleton-icon" />
                <span className="skeleton-block skeleton-text skeleton-text-sm" />
                <span className="skeleton-block skeleton-text skeleton-text-md" />
              </article>
              <article className="stat-card stat-card-mint skeleton-card">
                <span className="skeleton-block skeleton-icon" />
                <span className="skeleton-block skeleton-text skeleton-text-sm" />
                <span className="skeleton-block skeleton-text skeleton-text-md" />
              </article>
              <article className="stat-card stat-card-mint skeleton-card">
                <span className="skeleton-block skeleton-icon" />
                <span className="skeleton-block skeleton-text skeleton-text-sm" />
                <span className="skeleton-block skeleton-text skeleton-text-md" />
              </article>
              <article className="stat-card stat-card-mint skeleton-card">
                <span className="skeleton-block skeleton-icon" />
                <span className="skeleton-block skeleton-text skeleton-text-sm" />
                <span className="skeleton-block skeleton-text skeleton-text-md" />
              </article>
            </>
          ) : (
            <>
              <button
                type="button"
                className={`stat-card stat-card-button ${
                  activeSection === 'purchaseRequests' ? 'stat-card-active' : ''
                }`}
                onClick={() => setActiveSection('purchaseRequests')}
              >
                <CartIcon />
                <p className="stat-label">Purchase Request</p>
                <p className="stat-count">{purchaseRequestTotal}</p>
              </button>
              <button
                type="button"
                className={`stat-card stat-card-button ${
                  activeSection === 'assetTransfers' ? 'stat-card-active' : ''
                }`}
                onClick={() => setActiveSection('assetTransfers')}
              >
                <AssetTransferIcon />
                <p className="stat-label">Asset Transfer</p>
                <p className="stat-count">{assetTransferTotal}</p>
              </button>
              <button
                type="button"
                className={`stat-card stat-card-button ${
                  activeSection === 'requestTransfers' ? 'stat-card-active' : ''
                }`}
                onClick={() => setActiveSection('requestTransfers')}
              >
                <RequestTransferIcon />
                <p className="stat-label">Request Transfer</p>
                <p className="stat-count">{requestTransferTotal}</p>
              </button>
              <button
                type="button"
                className={`stat-card stat-card-button ${
                  activeSection === 'materialTransfers' ? 'stat-card-active' : ''
                }`}
                onClick={() => setActiveSection('materialTransfers')}
              >
                <RequestTransferIcon />
                <p className="stat-label">Material Transfer</p>
                <p className="stat-count">{materialTransferTotal}</p>
              </button>
              <button
                type="button"
                className={`stat-card stat-card-button ${
                  activeSection === 'materialAdjustments' ? 'stat-card-active' : ''
                }`}
                onClick={() => setActiveSection('materialAdjustments')}
              >
                <RequestTransferIcon />
                <p className="stat-label">Material Adjustment</p>
                <p className="stat-count">{materialAdjustmentTotal}</p>
              </button>
            </>
          )}
        </section>

        {activeSection === 'purchaseRequests' ? (
        <section className="transfer-section">
          <div className="section-header">
            <h2 className="section-title">Purchase Requests</h2>
            <button type="button" className="filter-button">
              Filter
              <FilterIcon />
            </button>
          </div>

          {isLoading ? (
            <div className="transfer-list" aria-hidden="true">
              {Array.from({ length: 3 }).map((_, index) => (
                <article key={index} className="transfer-card skeleton-card">
                  <div className="transfer-card-head">
                    <span className="skeleton-block skeleton-text skeleton-text-md" />
                    <span className="skeleton-block skeleton-chip" />
                  </div>

                  <div className="purchase-request-body">
                    <div className="purchase-request-main">
                      <div className="skeleton-stack">
                        <span className="skeleton-block skeleton-text skeleton-text-sm" />
                        <span className="skeleton-block skeleton-text skeleton-text-lg" />
                        <span className="skeleton-block skeleton-text skeleton-text-md" />
                        <span className="skeleton-block skeleton-text skeleton-text-full" />
                      </div>
                      <span className="skeleton-block skeleton-status" />
                    </div>

                    <span className="skeleton-block skeleton-chevron" />
                  </div>
                </article>
              ))}
            </div>
          ) : null}

          {!isLoading && loadError ? (
            <div className="dashboard-message-card dashboard-message-error">
              {loadError}
            </div>
          ) : null}

          {!isLoading && !loadError && purchaseRequests.length === 0 ? (
            <div className="dashboard-message-card">
              No pending purchase requests.
            </div>
          ) : null}

          {!isLoading && !loadError && purchaseRequests.length > 0 ? (
            <div className="transfer-list">
              {purchaseRequests.map((item) => (
                <Link
                  key={item.id}
                  to={`/purchase-requests/${encodeURIComponent(item.requestNumber)}?docType=${encodeURIComponent(item.documentType || 'PR005')}`}
                  className="transfer-card"
                >
                  <div className="transfer-card-head">
                    <span className="transfer-id">{item.requestNumber}</span>
                    <span className="purchase-request-status">{item.reStatus}</span>
                  </div>

                  <div className="purchase-request-body">
                    <div className="purchase-request-main">
                      <div>
                        <p className="transfer-helper">Branch</p>
                        <p className="transfer-name">{item.location || '-'}</p>
                      </div>
                    </div>

                    <ChevronRightIcon />
                  </div>
                </Link>
              ))}
            </div>
          ) : null}
        </section>
        ) : null}

        {activeSection === 'assetTransfers' ? (
        <section className="transfer-section">
          <div className="section-header">
            <h2 className="section-title">Asset Transfers</h2>
            <button type="button" className="filter-button">
              Filter
              <FilterIcon />
            </button>
          </div>

          {isLoading ? (
            <div className="transfer-list" aria-hidden="true">
              {Array.from({ length: 3 }).map((_, index) => (
                <article key={index} className="transfer-card skeleton-card">
                  <div className="transfer-card-head">
                    <span className="skeleton-block skeleton-text skeleton-text-md" />
                    <span className="skeleton-block skeleton-chip" />
                  </div>

                  <div className="purchase-request-body">
                    <div className="purchase-request-main">
                      <div className="skeleton-stack">
                        <span className="skeleton-block skeleton-text skeleton-text-sm" />
                        <span className="skeleton-block skeleton-text skeleton-text-lg" />
                      </div>
                      <span className="skeleton-block skeleton-status" />
                    </div>

                    <span className="skeleton-block skeleton-chevron" />
                  </div>
                </article>
              ))}
            </div>
          ) : null}

          {!isLoading && !loadError && assetTransfers.length === 0 ? (
            <div className="dashboard-message-card">
              No pending asset transfers.
            </div>
          ) : null}

          {!isLoading && !loadError && assetTransfers.length > 0 ? (
            <div className="transfer-list">
              {assetTransfers.map((item) => (
                <Link
                  key={item.id || item.requestNumber}
                  to={`/asset-transfers/${encodeURIComponent(item.requestNumber)}`}
                  className="transfer-card"
                >
                  <div className="transfer-card-head">
                    <span className="transfer-id">{item.requestNumber || '-'}</span>
                    <span className="purchase-request-status">{item.reStatus || '-'}</span>
                  </div>

                  <div className="purchase-request-body">
                    <div className="purchase-request-main">
                      <div>
                        <p className="transfer-helper">Branch</p>
                        <p className="transfer-name">{item.location || '-'}</p>
                      </div>
                    </div>

                    <ChevronRightIcon />
                  </div>
                </Link>
              ))}
            </div>
          ) : null}
        </section>
        ) : null}

        {activeSection === 'requestTransfers' ? (
        <section className="transfer-section">
          <div className="section-header">
            <h2 className="section-title">Request Transfers</h2>
            <button type="button" className="filter-button">
              Filter
              <FilterIcon />
            </button>
          </div>

          {isLoading ? (
            <div className="transfer-list" aria-hidden="true">
              {Array.from({ length: 3 }).map((_, index) => (
                <article key={index} className="transfer-card skeleton-card">
                  <div className="transfer-card-head">
                    <span className="skeleton-block skeleton-text skeleton-text-md" />
                    <span className="skeleton-block skeleton-chip" />
                  </div>

                  <div className="purchase-request-body">
                    <div className="purchase-request-main">
                      <div className="skeleton-stack">
                        <span className="skeleton-block skeleton-text skeleton-text-sm" />
                        <span className="skeleton-block skeleton-text skeleton-text-lg" />
                      </div>
                      <span className="skeleton-block skeleton-status" />
                    </div>

                    <span className="skeleton-block skeleton-chevron" />
                  </div>
                </article>
              ))}
            </div>
          ) : null}

          {!isLoading && !loadError && requestTransfers.length === 0 ? (
            <div className="dashboard-message-card">
              No pending request transfers.
            </div>
          ) : null}

          {!isLoading && !loadError && requestTransfers.length > 0 ? (
            <div className="transfer-list">
              {requestTransfers.map((item) => (
                <Link
                  key={item.id || item.requestNumber}
                  to={`/request-transfers/${encodeURIComponent(item.requestNumber)}?docType=${encodeURIComponent(item.documentType)}`}
                  className="transfer-card"
                >
                  <div className="transfer-card-head">
                    <span className="transfer-id">{item.requestNumber || '-'}</span>
                    <span className="purchase-request-status">{item.reStatus || '-'}</span>
                  </div>

                  <div className="purchase-request-body">
                    <div className="purchase-request-main">
                      <div>
                        <p className="transfer-helper">Branch</p>
                        <p className="transfer-name">{item.location || '-'}</p>
                      </div>
                    </div>

                    <ChevronRightIcon />
                  </div>
                </Link>
              ))}
            </div>
          ) : null}
        </section>
        ) : null}

        {activeSection === 'materialTransfers' ? (
        <section className="transfer-section">
          <div className="section-header">
            <h2 className="section-title">Material Transfers</h2>
            <button type="button" className="filter-button">
              Filter
              <FilterIcon />
            </button>
          </div>

          {isLoading ? (
            <div className="transfer-list" aria-hidden="true">
              {Array.from({ length: 3 }).map((_, index) => (
                <article key={index} className="transfer-card skeleton-card">
                  <div className="transfer-card-head">
                    <span className="skeleton-block skeleton-text skeleton-text-md" />
                    <span className="skeleton-block skeleton-chip" />
                  </div>

                  <div className="purchase-request-body">
                    <div className="purchase-request-main">
                      <div className="skeleton-stack">
                        <span className="skeleton-block skeleton-text skeleton-text-sm" />
                        <span className="skeleton-block skeleton-text skeleton-text-lg" />
                      </div>
                      <span className="skeleton-block skeleton-status" />
                    </div>

                    <span className="skeleton-block skeleton-chevron" />
                  </div>
                </article>
              ))}
            </div>
          ) : null}

          {!isLoading && !loadError && materialTransfers.length === 0 ? (
            <div className="dashboard-message-card">
              No pending material transfers.
            </div>
          ) : null}

          {!isLoading && !loadError && materialTransfers.length > 0 ? (
            <div className="transfer-list">
              {materialTransfers.map((item) => (
                <Link
                  key={item.id || item.requestNumber}
                  to={`/material-transfers/${encodeURIComponent(item.requestNumber)}?docType=${encodeURIComponent(item.documentType)}`}
                  className="transfer-card"
                >
                  <div className="transfer-card-head">
                    <span className="transfer-id">{item.requestNumber || '-'}</span>
                    <span className="purchase-request-status">{item.reStatus || '-'}</span>
                  </div>

                  <div className="purchase-request-body">
                    <div className="purchase-request-main">
                      <div>
                        <p className="transfer-helper">Branch</p>
                        <p className="transfer-name">{item.location || '-'}</p>
                      </div>
                    </div>

                    <ChevronRightIcon />
                  </div>
                </Link>
              ))}
            </div>
          ) : null}
        </section>
        ) : null}

        {activeSection === 'materialAdjustments' ? (
        <section className="transfer-section">
          <div className="section-header">
            <h2 className="section-title">Material Adjustments</h2>
            <button type="button" className="filter-button">
              Filter
              <FilterIcon />
            </button>
          </div>

          {isLoading ? (
            <div className="transfer-list" aria-hidden="true">
              {Array.from({ length: 3 }).map((_, index) => (
                <article key={index} className="transfer-card skeleton-card">
                  <div className="transfer-card-head">
                    <span className="skeleton-block skeleton-text skeleton-text-md" />
                    <span className="skeleton-block skeleton-chip" />
                  </div>

                  <div className="purchase-request-body">
                    <div className="purchase-request-main">
                      <div className="skeleton-stack">
                        <span className="skeleton-block skeleton-text skeleton-text-sm" />
                        <span className="skeleton-block skeleton-text skeleton-text-lg" />
                      </div>
                      <span className="skeleton-block skeleton-status" />
                    </div>

                    <span className="skeleton-block skeleton-chevron" />
                  </div>
                </article>
              ))}
            </div>
          ) : null}

          {!isLoading && !loadError && materialAdjustments.length === 0 ? (
            <div className="dashboard-message-card">
              No pending material adjustments.
            </div>
          ) : null}

          {!isLoading && !loadError && materialAdjustments.length > 0 ? (
            <div className="transfer-list">
              {materialAdjustments.map((item) => (
                <Link
                  key={item.id || item.requestNumber}
                  to={`/material-adjustments/${encodeURIComponent(item.requestNumber)}?docType=${encodeURIComponent(item.documentType)}`}
                  className="transfer-card"
                >
                  <div className="transfer-card-head">
                    <span className="transfer-id">{item.requestNumber || '-'}</span>
                    <span className="purchase-request-status">{item.reStatus || '-'}</span>
                  </div>

                  <div className="purchase-request-body">
                    <div className="purchase-request-main">
                      <div>
                        <p className="transfer-helper">Branch</p>
                        <p className="transfer-name">{item.location || '-'}</p>
                      </div>
                    </div>

                    <ChevronRightIcon />
                  </div>
                </Link>
              ))}
            </div>
          ) : null}
        </section>
        ) : null}

      </div>
    </main>
  )
}
