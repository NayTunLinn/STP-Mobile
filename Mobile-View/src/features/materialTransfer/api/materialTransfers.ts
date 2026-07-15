import {
  fetchPendingInventoryApprovals,
  type InventoryApprovalListItem,
  type InventoryApprovalListResponse,
} from '../../inventoryApproval/api/inventoryApprovalApi'
import type { AuthSession } from '../../auth/types'

export type MaterialTransferItem = InventoryApprovalListItem
export type MaterialTransferResponse = InventoryApprovalListResponse

export function fetchPendingMaterialTransfers(
  session: AuthSession,
): Promise<MaterialTransferResponse> {
  return fetchPendingInventoryApprovals(
    session,
    '/api/GoodTransfer',
    'material transfers',
  )
}
