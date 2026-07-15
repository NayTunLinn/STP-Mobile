import { Link, Navigate, useParams } from 'react-router-dom'
import { findStatById } from '../data/demoDashboard'

export function ModuleDetailPage() {
  const { moduleId = '' } = useParams()
  const stat = findStatById(moduleId)

  if (!stat) {
    return <Navigate to="/" replace />
  }

  return (
    <main className="mobile-shell">
      <div className="mobile-page detail-page">
        <Link to="/" className="back-link">
          Back
        </Link>

        <section className="detail-card">
          <p className="detail-kicker">Demo Module</p>
          <h1 className="detail-title">{stat.label}</h1>
          <p className="detail-copy">
            This is a lightweight placeholder screen for the {stat.label.toLowerCase()}{' '}
            module. Replace this with the real feature flow when the next API and
            screen are ready.
          </p>

          <div className="detail-meta">
            <div className="detail-meta-item">
              <span className="detail-meta-label">Count</span>
              <span className="detail-meta-value">{stat.count}</span>
            </div>
            <div className="detail-meta-item">
              <span className="detail-meta-label">Status</span>
              <span className="detail-meta-value">Demo Data</span>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}
