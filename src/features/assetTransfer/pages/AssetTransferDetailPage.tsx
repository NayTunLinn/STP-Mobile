import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../auth/context/useAuth'
import { markDashboardApprovalsChanged } from '../../dashboard/utils/approvalRefresh'
import {
  approveAssetTransfer,
  cancelAssetTransfer,
  fetchAssetTransferReasonCodes,
  type AssetTransferReasonCode,
} from '../api/assetTransferActions'
import {
  fetchAssetTransferDetail,
  type AssetTransferApproval,
  type AssetTransferDetail,
  type AssetTransferDetailItem,
} from '../api/assetTransferDetail'
import { formatCompactDate, formatFixedAmount, formatShortDate } from '../../../shared/utils/formatters'

type AssetTransferTab = 'items' | 'approval'
type DetailAction = 'approve' | 'cancel' | 'query'

const assetTransferDetailRequests = new Map<string, Promise<AssetTransferDetail>>()

function getAssetTransferDetailRequestKey(
  session: NonNullable<ReturnType<typeof useAuth>['session']>,
  requestNumber: string,
) {
  return `${session.domain}|${session.token}|${requestNumber}`
}

function loadAssetTransferDetailOnce(
  session: NonNullable<ReturnType<typeof useAuth>['session']>,
  requestNumber: string,
  forceRefresh = false,
) {
  const requestKey = getAssetTransferDetailRequestKey(session, requestNumber)

  if (forceRefresh) {
    assetTransferDetailRequests.delete(requestKey)
  }

  const existingRequest = assetTransferDetailRequests.get(requestKey)

  if (existingRequest) {
    return existingRequest
  }

  const request = fetchAssetTransferDetail(session, requestNumber).catch((error: unknown) => {
    assetTransferDetailRequests.delete(requestKey)
    throw error
  })

  assetTransferDetailRequests.set(requestKey, request)

  return request
}

function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="detail-nav-icon">
      <path d="m15 6-6 6 6 6" />
    </svg>
  )
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="detail-nav-icon">
      <circle cx="12" cy="5" r="1.6" />
      <circle cx="12" cy="12" r="1.6" />
      <circle cx="12" cy="19" r="1.6" />
    </svg>
  )
}

function SettingsPrintIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="settings-menu-icon">
      <path d="M7 9V4h10v5" />
      <path d="M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" />
      <path d="M7 14h10v6H7z" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="action-icon">
      <path d="m5 13 4 4L19 7" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="action-icon">
      <path d="M6 6l12 12" />
      <path d="M18 6 6 18" />
    </svg>
  )
}

function HelpIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="action-icon">
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.25a2.5 2.5 0 1 1 4 2c-.8.58-1.5 1.1-1.5 2.25" />
      <path d="M12 17h.01" />
    </svg>
  )
}

function ActionsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="fab-icon">
      <path d="M5 7h14" />
      <path d="M5 12h14" />
      <path d="M5 17h14" />
      <circle cx="8" cy="7" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="16" cy="12" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="10" cy="17" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  )
}

function AlertIcon({ tone }: { tone: 'success' | 'error' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`feedback-icon feedback-icon-${tone}`}
    >
      {tone === 'success' ? (
        <path d="m5 13 4 4L19 7" />
      ) : (
        <>
          <path d="M12 8v5" />
          <path d="M12 16h.01" />
          <path d="m10.3 4 9.4 16.2A1.2 1.2 0 0 1 18.7 22H5.3a1.2 1.2 0 0 1-1-1.8L13.7 4a1.2 1.2 0 0 0-1.4 0Z" />
        </>
      )}
    </svg>
  )
}

function PersonIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="person-icon">
      <circle cx="12" cy="8" r="3" />
      <path d="M6 19a6 6 0 0 1 12 0" />
    </svg>
  )
}

function displayPair(code: string, description: string, fallback = '-') {
  if (code && description) {
    return `${code}:${description}`
  }

  return code || description || fallback
}

function DetailSkeleton() {
  return (
    <>
      <section className="pr-header-card skeleton-card" aria-hidden="true">
        <div className="pr-header-title-row">
          <div className="skeleton-stack">
            <span className="skeleton-block skeleton-text skeleton-text-sm" />
            <span className="skeleton-block skeleton-text skeleton-text-lg" />
          </div>
          <span className="skeleton-block skeleton-chip" />
        </div>
        <div className="pr-header-info-grid">
          <span className="skeleton-block skeleton-text skeleton-text-full" />
          <span className="skeleton-block skeleton-text skeleton-text-md" />
          <span className="skeleton-block skeleton-text skeleton-text-md" />
        </div>
      </section>
    </>
  )
}

function AssetItemPanel({ item }: { item: AssetTransferDetailItem }) {
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const itemDetails = [
    ['From Asset', displayPair(item.srcAssetCode, item.srcAssetDescription)],
    ['To Asset', displayPair(item.desAssetCode, item.desAssetDescription)],
    ['From Branch', displayPair(item.srcBranch, item.srcBranchDescription)],
    ['To Branch', displayPair(item.desBranch, item.desBranchDescription)],
    ['From Warehouse', displayPair(item.srcWarehouse, item.srcWarehouseDescription)],
    ['To Warehouse', displayPair(item.desWarehouse, item.desWarehouseDescription)],
    ['From Department', displayPair(item.srcDepartment, item.srcDepartmentDescription)],
    ['To Department', displayPair(item.desDepartment, item.desDepartmentDescription)],
    ['From Tag No', item.srcTagNumber],
    ['To Tag No', item.desTagNumber],
    ['From Map Address', item.srcMapAddress],
    ['To Map Address', item.desMapAddress],
    ['Acquisition Cost', formatFixedAmount(item.assetAcquisitionCost)],
    ['Status', item.reStatus || item.status],
  ] satisfies Array<[string, string | number]>

  return (
    <article className="bidding-comparison-card">
      <div className="bidding-comparison-head">
        <div>
          <p className="bidding-comparison-label">Line {item.lineItem || '-'}</p>
          <h3 className="bidding-comparison-title">
            {displayPair(item.srcAssetCode, item.desAssetCode)}
          </h3>
        </div>
        <span className="bidding-comparison-status bidding-comparison-status-inactive">
          {item.reStatus || item.status || 'OPEN'}
        </span>
      </div>

      <button
        type="button"
        className="pr-item-dropdown-toggle"
        aria-expanded={isDetailsOpen}
        onClick={() => setIsDetailsOpen((current) => !current)}
      >
        <span>More asset details</span>
        <span className={`pr-item-dropdown-icon ${isDetailsOpen ? 'pr-item-dropdown-icon-open' : ''}`}>
          ^
        </span>
      </button>

      {isDetailsOpen ? (
        <dl className="bidding-comparison-grid">
          {itemDetails.map(([label, value]) => (
            <div key={label} className="bidding-comparison-row">
              <dt>{label}</dt>
              <dd>{value === '' ? '-' : value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </article>
  )
}

function ApprovalPanel({ approval }: { approval: AssetTransferApproval }) {
  const approvalTone =
    approval.status.toUpperCase() === 'APPROVED' ? 'approved' : 'neutral'

  return (
    <article className="approval-card">
      <div className="approval-card-head">
        <div className="person-badge person-badge-neutral approval-person-badge">
          <PersonIcon />
        </div>
        <div className="approval-card-main">
          <p className="approval-name">{approval.approverName || 'Pending approver'}</p>
          <p className="approval-meta">{`Level ${approval.approveLevel} - ${approval.branch || 'Branch not set'}`}</p>
          {approval.note ? <p className="approval-note">{approval.note}</p> : null}
        </div>
        <span className={`approval-status approval-status-${approvalTone}`}>
          {approval.status || 'OPEN'}
        </span>
      </div>
      <p className="approval-date">
        {approval.approvedDate && approval.approvedDate !== '0001-01-01T00:00:00'
          ? `Updated ${formatCompactDate(approval.approvedDate)}`
          : 'Waiting for action'}
      </p>
    </article>
  )
}

export function AssetTransferDetailPage() {
  const { requestNumber = '' } = useParams()
  const navigate = useNavigate()
  const { session } = useAuth()
  const [activeTab, setActiveTab] = useState<AssetTransferTab>('items')
  const [detail, setDetail] = useState<AssetTransferDetail | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [isActionsOpen, setIsActionsOpen] = useState(false)
  const [isApproveOpen, setIsApproveOpen] = useState(false)
  const [isCancelOpen, setIsCancelOpen] = useState(false)
  const [approveNote, setApproveNote] = useState('')
  const [cancelComment, setCancelComment] = useState('')
  const [selectedReasonCode, setSelectedReasonCode] = useState('')
  const [reasonCodes, setReasonCodes] = useState<AssetTransferReasonCode[]>([])
  const [reasonCodeError, setReasonCodeError] = useState('')
  const [isLoadingReasonCodes, setIsLoadingReasonCodes] = useState(false)
  const [isSubmittingApprove, setIsSubmittingApprove] = useState(false)
  const [isSubmittingCancel, setIsSubmittingCancel] = useState(false)
  const [detailVersion, setDetailVersion] = useState(0)
  const [actionFeedback, setActionFeedback] = useState<{
    tone: 'success' | 'error'
    title?: string
    message: string
  } | null>(null)
  const decodedRequestNumber = decodeURIComponent(requestNumber)

  useEffect(() => {
    let active = true

    async function loadDetail() {
      if (!session || !decodedRequestNumber) {
        return
      }

      try {
        setIsLoading(true)
        setLoadError('')
        const nextDetail = await loadAssetTransferDetailOnce(
          session,
          decodedRequestNumber,
          detailVersion > 0,
        )

        if (active) {
          setDetail(nextDetail)
        }
      } catch (error) {
        if (active) {
          setLoadError(
            error instanceof Error
              ? error.message
              : 'Unable to load asset transfer detail.',
          )
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    void loadDetail()

    return () => {
      active = false
    }
  }, [decodedRequestNumber, detailVersion, session])

  const header = detail?.header
  const actionItems: Array<{
    key: DetailAction
    label: string
    icon: ReactNode
    tone: 'success' | 'danger' | 'info'
  }> = [
    { key: 'approve', label: 'Approve', icon: <CheckIcon />, tone: 'success' },
    { key: 'cancel', label: 'Cancel', icon: <CloseIcon />, tone: 'danger' },
    { key: 'query', label: 'Query', icon: <HelpIcon />, tone: 'info' },
  ]

  function handlePrintClick() {
    setIsSettingsOpen(false)
    navigate(`/asset-transfers/${encodeURIComponent(decodedRequestNumber)}/print`)
  }

  function handleActionClick(action: DetailAction) {
    if (action === 'approve') {
      setIsActionsOpen(false)
      setIsApproveOpen(true)
      return
    }

    if (action === 'cancel') {
      setIsActionsOpen(false)
      setIsCancelOpen(true)
      setReasonCodeError('')
      void loadReasonCodes()
      return
    }

    setIsActionsOpen(false)
  }

  function handleCloseApprove() {
    if (isSubmittingApprove) {
      return
    }

    setIsApproveOpen(false)
    setApproveNote('')
  }

  function handleCloseCancel() {
    if (isSubmittingCancel) {
      return
    }

    setIsCancelOpen(false)
    setCancelComment('')
    setSelectedReasonCode('')
    setReasonCodeError('')
  }

  async function loadReasonCodes() {
    if (!session || reasonCodes.length > 0 || isLoadingReasonCodes) {
      return
    }

    try {
      setIsLoadingReasonCodes(true)
      setReasonCodeError('')
      const nextReasonCodes = await fetchAssetTransferReasonCodes(session)

      setReasonCodes(nextReasonCodes)
      setSelectedReasonCode((current) => current || nextReasonCodes[0]?.reasonCode || '')
    } catch (error) {
      setReasonCodeError(
        error instanceof Error ? error.message : 'Unable to load reason codes.',
      )
    } finally {
      setIsLoadingReasonCodes(false)
    }
  }

  async function handleApproveSubmit() {
    if (!session || !decodedRequestNumber) {
      return
    }

    try {
      setIsSubmittingApprove(true)
      setActionFeedback(null)

      const message = await approveAssetTransfer(session, {
        requestNumber: decodedRequestNumber,
        note: approveNote.trim(),
      })

      assetTransferDetailRequests.delete(
        getAssetTransferDetailRequestKey(session, decodedRequestNumber),
      )
      markDashboardApprovalsChanged()
      setActionFeedback({ tone: 'success', message })
      setIsApproveOpen(false)
      setApproveNote('')
      setDetailVersion((current) => current + 1)
    } catch (error) {
      setActionFeedback({
        tone: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Unable to approve this asset transfer.',
      })
    } finally {
      setIsSubmittingApprove(false)
    }
  }

  async function handleCancelSubmit() {
    if (!session || !decodedRequestNumber) {
      return
    }

    if (!selectedReasonCode) {
      setReasonCodeError('Please choose a reason code.')
      return
    }

    try {
      setIsSubmittingCancel(true)
      setActionFeedback(null)
      setReasonCodeError('')

      const message = await cancelAssetTransfer(session, {
        requestNumber: decodedRequestNumber,
        reasonCode: selectedReasonCode,
        comment: cancelComment.trim(),
      })

      assetTransferDetailRequests.delete(
        getAssetTransferDetailRequestKey(session, decodedRequestNumber),
      )
      markDashboardApprovalsChanged()
      setActionFeedback({ tone: 'success', title: 'Cancelled', message })
      setIsCancelOpen(false)
      setCancelComment('')
      setSelectedReasonCode('')
      setDetailVersion((current) => current + 1)
    } catch (error) {
      setActionFeedback({
        tone: 'error',
        title: 'Action failed',
        message:
          error instanceof Error
            ? error.message
            : 'Unable to cancel this asset transfer.',
      })
    } finally {
      setIsSubmittingCancel(false)
    }
  }

  return (
    <main className="mobile-shell detail-shell">
      <header className="detail-topbar">
        <Link to="/" className="detail-nav-button" aria-label="Back to dashboard">
          <BackIcon />
        </Link>
        <h1 className="detail-screen-title">Asset Transfer</h1>
        <button
          type="button"
          className="detail-nav-button"
          aria-label="More options"
          onClick={() => setIsSettingsOpen(true)}
        >
          <MenuIcon />
        </button>
      </header>

      {isSettingsOpen ? (
        <div className="settings-menu-overlay">
          <button
            type="button"
            className="settings-menu-backdrop"
            aria-label="Close settings menu"
            onClick={() => setIsSettingsOpen(false)}
          />
          <section className="settings-menu-card" aria-label="Document settings">
            <button type="button" className="settings-menu-row" onClick={handlePrintClick}>
              <SettingsPrintIcon />
              <span>Print</span>
            </button>
          </section>
        </div>
      ) : null}

      <div className="mobile-page detail-page">
        {isLoading ? <DetailSkeleton /> : null}

        {!isLoading && loadError ? (
          <div className="dashboard-message-card dashboard-message-error">
            {loadError}
          </div>
        ) : null}

        {!isLoading && !loadError && header && detail ? (
          <>
            <section className="pr-header-card">
              <div className="pr-header-title-row">
                <div className="pr-header-title-block">
                  <p className="pr-header-label">Request No*</p>
                  <p className="pr-request-number">
                    {header.requestNumber || header.documentNo}
                  </p>
                </div>
                <span
                  className={`pr-status-badge ${
                    header.reStatus?.toUpperCase() === 'APPROVED'
                      ? 'pr-status-badge-approved'
                      : 'pr-status-badge-pending'
                  }`}
                >
                  {header.reStatus || header.status || 'PENDING'}
                </span>
              </div>

              <dl className="pr-header-info-grid">
                <div className="pr-header-info-item pr-header-info-wide">
                  <dt>Transfer Type*</dt>
                  <dd>{displayPair(header.documentType, header.documentTypeDescription)}</dd>
                </div>
                <div className="pr-header-info-item">
                  <dt>Status</dt>
                  <dd>{header.reStatus || header.status || '-'}</dd>
                </div>
                <div className="pr-header-info-item">
                  <dt>Document Date*</dt>
                  <dd>{formatShortDate(header.documentDate || header.createdOn)}</dd>
                </div>
                <div className="pr-header-info-item">
                  <dt>Total Quantity</dt>
                  <dd>{header.totalQty.toLocaleString('en-US')}</dd>
                </div>
                <div className="pr-header-info-item">
                  <dt>Total Amount</dt>
                  <dd className="pr-amount-value">{formatFixedAmount(header.totalAmount)}</dd>
                </div>
                <div className="pr-header-info-item pr-header-info-wide">
                  <dt>Property*</dt>
                  <dd>{header.property || '-'}</dd>
                </div>
                <div className="pr-header-info-item">
                  <dt>Branch*</dt>
                  <dd>{displayPair(header.branch, header.branchName)}</dd>
                </div>
                <div className="pr-header-info-item">
                  <dt>Created By</dt>
                  <dd>{displayPair(header.createdBy, header.createdByName)}</dd>
                </div>
                <div className="pr-header-info-item pr-header-info-wide">
                  <dt>Description</dt>
                  <dd>{header.description || header.comment || '-'}</dd>
                </div>
                <div className="pr-header-info-item pr-header-info-wide">
                  <dt>Reason</dt>
                  <dd>{displayPair(header.reason, header.reasonDescription)}</dd>
                </div>
              </dl>
            </section>

            <div className="pr-tabs" role="tablist" aria-label="Asset transfer sections">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'items'}
                className={`pr-tab ${activeTab === 'items' ? 'pr-tab-active' : ''}`}
                onClick={() => setActiveTab('items')}
              >
                Items
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'approval'}
                className={`pr-tab ${activeTab === 'approval' ? 'pr-tab-active' : ''}`}
                onClick={() => setActiveTab('approval')}
              >
                Approval Detail
              </button>
            </div>

            {activeTab === 'items' ? (
              <section className="detail-section">
                <h2 className="detail-section-title">
                  {`Asset Items (${detail.items.length})`}
                </h2>
                <div className="detail-stack">
                  {detail.items.map((item) => (
                    <AssetItemPanel
                      key={`${item.transactionReference}-${item.lineItem}`}
                      item={item}
                    />
                  ))}
                </div>
              </section>
            ) : null}

            {activeTab === 'approval' ? (
              <section className="detail-section">
                <h2 className="detail-section-title">
                  {`Approval Detail (${detail.approvals.length})`}
                </h2>
                <div className="detail-stack">
                  {detail.approvals.map((approval) => (
                    <ApprovalPanel key={approval.id} approval={approval} />
                  ))}
                </div>
              </section>
            ) : null}
          </>
        ) : null}

        {!isLoading && !loadError && header ? (
          <>
            <button
              type="button"
              className="detail-fab"
              aria-label={isActionsOpen ? 'Close actions' : 'Open actions'}
              onClick={() => setIsActionsOpen((current) => !current)}
            >
              <ActionsIcon />
            </button>

            {isActionsOpen ? (
              <div className="action-overlay">
                <button
                  type="button"
                  className="action-overlay-backdrop"
                  aria-label="Close actions"
                  onClick={() => setIsActionsOpen(false)}
                />
                <div className="action-sheet">
                  <div className="action-list">
                    {actionItems.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        className="action-row"
                        onClick={() => handleActionClick(item.key)}
                      >
                        <span className="action-row-label">{item.label}</span>
                        <span className={`action-badge action-badge-${item.tone}`}>
                          {item.icon}
                        </span>
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="action-close-button"
                    onClick={() => setIsActionsOpen(false)}
                  >
                    <span className="action-close-mark">
                      <CloseIcon />
                    </span>
                    Close Actions
                  </button>
                </div>
              </div>
            ) : null}

            {isApproveOpen ? (
              <div className="approve-overlay">
                <button
                  type="button"
                  className="action-overlay-backdrop"
                  aria-label="Close approve note"
                  onClick={handleCloseApprove}
                />
                <section
                  className="approve-modal"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="approve-note-title"
                >
                  <div className="approve-modal-head">
                    <h2 id="approve-note-title" className="approve-modal-title">
                      Approve Note
                    </h2>
                    <button
                      type="button"
                      className="approve-close-button"
                      aria-label="Close approve note"
                      onClick={handleCloseApprove}
                    >
                      <CloseIcon />
                    </button>
                  </div>
                  <p className="approve-modal-copy">
                    Add note comment before approving this asset transfer.
                  </p>
                  <label className="approve-label" htmlFor="approve-note">
                    Note Comment
                  </label>
                  <textarea
                    id="approve-note"
                    className="approve-textarea"
                    placeholder="Enter note comment"
                    value={approveNote}
                    onChange={(event) => setApproveNote(event.target.value)}
                    rows={5}
                  />
                  <div className="approve-actions">
                    <button
                      type="button"
                      className="approve-secondary-button"
                      onClick={handleCloseApprove}
                      disabled={isSubmittingApprove}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="approve-primary-button"
                      onClick={() => void handleApproveSubmit()}
                      disabled={isSubmittingApprove}
                    >
                      {isSubmittingApprove ? 'Approving...' : 'Confirm Approve'}
                    </button>
                  </div>
                </section>
              </div>
            ) : null}

            {isCancelOpen ? (
              <div className="approve-overlay">
                <button
                  type="button"
                  className="action-overlay-backdrop"
                  aria-label="Close cancel note"
                  onClick={handleCloseCancel}
                />
                <section
                  className="approve-modal"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="asset-cancel-note-title"
                >
                  <div className="approve-modal-head">
                    <h2 id="asset-cancel-note-title" className="approve-modal-title">
                      Cancel Transfer
                    </h2>
                    <button
                      type="button"
                      className="approve-close-button"
                      aria-label="Close cancel note"
                      onClick={handleCloseCancel}
                    >
                      <CloseIcon />
                    </button>
                  </div>
                  <p className="approve-modal-copy">
                    Choose a reason code and add comment before cancelling this asset transfer.
                  </p>

                  <label className="approve-label" htmlFor="asset-cancel-reason-code">
                    Reason Code
                  </label>
                  <select
                    id="asset-cancel-reason-code"
                    className="approve-select"
                    value={selectedReasonCode}
                    onChange={(event) => setSelectedReasonCode(event.target.value)}
                    disabled={isLoadingReasonCodes || isSubmittingCancel}
                  >
                    <option value="">
                      {isLoadingReasonCodes ? 'Loading reason codes...' : 'Select reason code'}
                    </option>
                    {reasonCodes.map((reason) => (
                      <option key={reason.reasonCode} value={reason.reasonCode}>
                        {`${reason.reasonCode} - ${reason.description}`}
                      </option>
                    ))}
                  </select>
                  {reasonCodeError ? (
                    <p className="approve-field-error">{reasonCodeError}</p>
                  ) : null}

                  <label className="approve-label" htmlFor="asset-cancel-comment">
                    Comment
                  </label>
                  <textarea
                    id="asset-cancel-comment"
                    className="approve-textarea"
                    placeholder="Enter comment"
                    value={cancelComment}
                    onChange={(event) => setCancelComment(event.target.value)}
                    rows={5}
                    disabled={isSubmittingCancel}
                  />
                  <div className="approve-actions">
                    <button
                      type="button"
                      className="approve-secondary-button"
                      onClick={handleCloseCancel}
                      disabled={isSubmittingCancel}
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      className="approve-primary-button approve-danger-button"
                      onClick={() => void handleCancelSubmit()}
                      disabled={isSubmittingCancel || isLoadingReasonCodes}
                    >
                      {isSubmittingCancel ? 'Cancelling...' : 'Confirm Cancel'}
                    </button>
                  </div>
                </section>
              </div>
            ) : null}

            {actionFeedback ? (
              <div className="feedback-overlay" role="presentation">
                <button
                  type="button"
                  className="feedback-backdrop"
                  aria-label="Dismiss feedback"
                  onClick={() => setActionFeedback(null)}
                />
                <section
                  className={`feedback-card feedback-card-${actionFeedback.tone}`}
                  role="alertdialog"
                  aria-modal="true"
                  aria-live="assertive"
                >
                  <AlertIcon tone={actionFeedback.tone} />
                  <div className="feedback-copy">
                    <p className="feedback-title">
                      {actionFeedback.title ??
                        (actionFeedback.tone === 'success' ? 'Approved' : 'Action failed')}
                    </p>
                    <p className="feedback-message">{actionFeedback.message}</p>
                  </div>
                  <button
                    type="button"
                    className="feedback-close"
                    onClick={() => setActionFeedback(null)}
                  >
                    Close
                  </button>
                </section>
              </div>
            ) : null}
          </>
        ) : null}
      </div>
    </main>
  )
}
