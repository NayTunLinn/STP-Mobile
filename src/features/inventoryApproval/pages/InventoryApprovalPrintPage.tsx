import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../../auth/context/useAuth'
import { fetchInventoryPrintPdf } from '../api/inventoryApprovalApi'
import { loadPdfOnce } from '../../../shared/utils/pdfRequestCache'

type InventoryApprovalPrintPageProps = {
  title: string
  basePath: string
  detailRoute: string
}

function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="detail-nav-icon">
      <path d="m15 6-6 6 6 6" />
    </svg>
  )
}

export function InventoryApprovalPrintPage({
  title,
  basePath,
  detailRoute,
}: InventoryApprovalPrintPageProps) {
  const { requestNumber = '' } = useParams()
  const location = useLocation()
  const { session } = useAuth()
  const [pdfUrl, setPdfUrl] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const docType = useMemo(() => {
    const params = new URLSearchParams(location.search)
    return params.get('docType') || ''
  }, [location.search])

  const decodedRequestNumber = decodeURIComponent(requestNumber)
  const detailPath = `/${detailRoute}/${encodeURIComponent(decodedRequestNumber)}?docType=${encodeURIComponent(docType)}`

  useEffect(() => {
    let active = true
    let objectUrl = ''

    async function loadPdf() {
      if (!session || !decodedRequestNumber) {
        return
      }

      try {
        setIsLoading(true)
        setLoadError('')
        const blob = await loadPdfOnce(
          `${session.domain}|${session.token}|${basePath}|${decodedRequestNumber}|${docType}`,
          () => fetchInventoryPrintPdf(session, basePath, decodedRequestNumber, docType),
        )

        objectUrl = URL.createObjectURL(blob)

        if (active) {
          setPdfUrl(objectUrl)
        }
      } catch (error) {
        if (active) {
          setLoadError(
            error instanceof Error ? error.message : 'Unable to load print PDF.',
          )
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    void loadPdf()

    return () => {
      active = false

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl)
      }
    }
  }, [basePath, decodedRequestNumber, docType, session])

  return (
    <main className="print-shell detail-shell">
      <header className="detail-topbar">
        <Link to={detailPath} className="detail-nav-button" aria-label="Back to detail">
          <BackIcon />
        </Link>
        <h1 className="detail-screen-title">{`${title} Print`}</h1>
        <span aria-hidden="true" />
      </header>

      <div className="print-page">
        {isLoading ? (
          <section className="print-state-card skeleton-card" aria-hidden="true">
            <span className="skeleton-block skeleton-text skeleton-text-lg" />
            <span className="skeleton-block skeleton-text skeleton-text-full" />
            <span className="skeleton-block print-skeleton-preview" />
          </section>
        ) : null}

        {!isLoading && loadError ? (
          <div className="dashboard-message-card dashboard-message-error">
            {loadError}
          </div>
        ) : null}

        {!isLoading && !loadError && pdfUrl ? (
          <section className="pdf-view-card">
            <iframe
              title={`Print view ${decodedRequestNumber}`}
              src={pdfUrl}
              className="pdf-view-frame"
            />
          </section>
        ) : null}
      </div>
    </main>
  )
}
