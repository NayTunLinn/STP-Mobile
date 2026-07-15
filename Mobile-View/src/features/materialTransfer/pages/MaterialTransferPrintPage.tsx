import { InventoryApprovalPrintPage } from '../../inventoryApproval/pages/InventoryApprovalPrintPage'

export function MaterialTransferPrintPage() {
  return (
    <InventoryApprovalPrintPage
      title="Material Transfer"
      basePath="/api/GoodTransfer"
      detailRoute="material-transfers"
    />
  )
}
