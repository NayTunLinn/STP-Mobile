import { InventoryApprovalPrintPage } from '../../inventoryApproval/pages/InventoryApprovalPrintPage'

export function MaterialAdjustmentPrintPage() {
  return (
    <InventoryApprovalPrintPage
      title="Material Adjustment"
      basePath="/api/InventoryAdjustment"
      detailRoute="material-adjustments"
    />
  )
}
