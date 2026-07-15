import {
  fetchPendingInventoryApprovals,
  type InventoryApprovalListItem,
  type InventoryApprovalListResponse,
} from '../../inventoryApproval/api/inventoryApprovalApi'
import type { AuthSession } from '../../auth/types'

export type MaterialAdjustmentItem = InventoryApprovalListItem
export type MaterialAdjustmentResponse = InventoryApprovalListResponse

export function fetchPendingMaterialAdjustments(
  session: AuthSession,
): Promise<MaterialAdjustmentResponse> {
  return fetchPendingInventoryApprovals(
    session,
    '/api/InventoryAdjustment',
    'material adjustments',
  )
}
