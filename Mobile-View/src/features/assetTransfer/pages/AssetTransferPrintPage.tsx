import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../../auth/context/useAuth'
import { fetchAssetTransferPrintPdf } from '../api/assetTransferPrint'
import { loadPdfOnce } from '../../../shared/utils/pdfRequestCache'

function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="detail-nav-icon">
      <path d="m15 6-6 6 6 6" />
    </svg>
  )
}

export function AssetTransferPrintPage() {
  const { requestNumber = '' } = useParams()
  const { session } = useAuth()
  const [pdfUrl, setPdfUrl] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const decodedRequestNumber = decodeURIComponent(requestNumber)
  const detailPath = `/asset-transfers/${encodeURIComponent(decodedRequestNumber)}`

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
          `${session.domain}|${session.token}|asset-transfer|${decodedRequestNumber}`,
          () => fetchAssetTransferPrintPdf(session, decodedRequestNumber),
        )
        objectUrl = URL.createObjectURL(blob)

        if (active) {
          setPdfUrl(objectUrl)
        }
      } catch (error) {
        if (active) {
          setLoadError(
            error instanceof Error
              ? error.message
              : 'Unable to load asset transfer print PDF.',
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
  }, [decodedRequestNumber, session])

  return (
    <main className="print-shell detail-shell">
      <header className="detail-topbar">
        <Link to={detailPath} className="detail-nav-button" aria-label="Back to detail">
          <BackIcon />
        </Link>
        <h1 className="detail-screen-title">Print View</h1>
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
              title={`Asset transfer print view ${decodedRequestNumber}`}
              src={pdfUrl}
              className="pdf-view-frame"
            />
          </section>
        ) : null}
      </div>
    </main>
  )
}
