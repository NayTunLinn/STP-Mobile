import { InventoryApprovalDetailPage } from '../../inventoryApproval/pages/InventoryApprovalDetailPage'

export function MaterialAdjustmentDetailPage() {
  return (
    <InventoryApprovalDetailPage
      title="Material Adjustment"
      basePath="/api/InventoryAdjustment"
      detailRoute="material-adjustments"
      fallbackName="material adjustment"
    />
  )
}
