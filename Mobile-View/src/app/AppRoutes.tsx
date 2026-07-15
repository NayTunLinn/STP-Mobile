import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './ProtectedRoute'
import { useAuth } from '../features/auth/context/useAuth'
import { LoginPage } from '../features/auth/pages/LoginPage'
import { AssetTransferDetailPage } from '../features/assetTransfer/pages/AssetTransferDetailPage'
import { AssetTransferPrintPage } from '../features/assetTransfer/pages/AssetTransferPrintPage'
import { DashboardPage } from '../features/dashboard/pages/DashboardPage'
import { MaterialAdjustmentDetailPage } from '../features/materialAdjustment/pages/MaterialAdjustmentDetailPage'
import { MaterialAdjustmentPrintPage } from '../features/materialAdjustment/pages/MaterialAdjustmentPrintPage'
import { MaterialTransferDetailPage } from '../features/materialTransfer/pages/MaterialTransferDetailPage'
import { MaterialTransferPrintPage } from '../features/materialTransfer/pages/MaterialTransferPrintPage'
import { ModuleDetailPage } from '../features/dashboard/pages/ModuleDetailPage'
import { PurchaseRequestDetailPage } from '../features/purchaseRequest/pages/PurchaseRequestDetailPage'
import { PurchaseRequestPrintPage } from '../features/purchaseRequest/pages/PurchaseRequestPrintPage'
import { RequestTransferDetailPage } from '../features/requestTransfer/pages/RequestTransferDetailPage'
import { RequestTransferPrintPage } from '../features/requestTransfer/pages/RequestTransferPrintPage'

export function AppRoutes() {
  const { isAuthenticated, isReady } = useAuth()

  if (!isReady) {
    return null
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />}
      />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/modules/:moduleId"
        element={
          <ProtectedRoute>
            <ModuleDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/purchase-requests/:requestNumber"
        element={
          <ProtectedRoute>
            <PurchaseRequestDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/purchase-requests/:requestNumber/print"
        element={
          <ProtectedRoute>
            <PurchaseRequestPrintPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/asset-transfers/:requestNumber"
        element={
          <ProtectedRoute>
            <AssetTransferDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/asset-transfers/:requestNumber/print"
        element={
          <ProtectedRoute>
            <AssetTransferPrintPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/request-transfers/:requestNumber"
        element={
          <ProtectedRoute>
            <RequestTransferDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/request-transfers/:requestNumber/print"
        element={
          <ProtectedRoute>
            <RequestTransferPrintPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/material-transfers/:requestNumber"
        element={
          <ProtectedRoute>
            <MaterialTransferDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/material-transfers/:requestNumber/print"
        element={
          <ProtectedRoute>
            <MaterialTransferPrintPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/material-adjustments/:requestNumber"
        element={
          <ProtectedRoute>
            <MaterialAdjustmentDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/material-adjustments/:requestNumber/print"
        element={
          <ProtectedRoute>
            <MaterialAdjustmentPrintPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/transfers/:requestNumber"
        element={
          <ProtectedRoute>
            <PurchaseRequestDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="*"
        element={<Navigate to={isAuthenticated ? '/' : '/login'} replace />}
      />
    </Routes>
  )
}
