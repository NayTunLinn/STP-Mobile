import { InventoryApprovalDetailPage } from '../../inventoryApproval/pages/InventoryApprovalDetailPage'

export function MaterialTransferDetailPage() {
  return (
    <InventoryApprovalDetailPage
      title="Material Transfer"
      basePath="/api/GoodTransfer"
      detailRoute="material-transfers"
      fallbackName="material transfer"
    />
  )
}
