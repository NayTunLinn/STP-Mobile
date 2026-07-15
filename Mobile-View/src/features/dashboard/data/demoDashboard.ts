export type DashboardStat = {
  id: string
  label: string
  count: number
  accent: 'green' | 'slate' | 'mint'
}

export type AssetTransfer = {
  id: string
  location: string
  nextApprover: string
  avatarTone: 'green' | 'neutral' | 'mint'
}

export const dashboardStats: DashboardStat[] = [
  {
    id: 'asset-transfer',
    label: 'Asset Transfer',
    count: 5,
    accent: 'green',
  },
  {
    id: 'purchase-bidding',
    label: 'Purchase Bidding',
    count: 1,
    accent: 'slate',
  },
  {
    id: 'purchase-request',
    label: 'Purchase Request',
    count: 38,
    accent: 'mint',
  },
  {
    id: 'request-transfer',
    label: 'Request Transfer',
    count: 5,
    accent: 'mint',
  },
]

export const assetTransfers: AssetTransfer[] = [
  {
    id: 'AT00038',
    location: 'BAG-Bago-Bago',
    nextApprover: 'Ma Thidar Hlaing',
    avatarTone: 'mint',
  },
  {
    id: 'AT00040',
    location: 'HO-Head Office',
    nextApprover: 'Mr Win Zaw',
    avatarTone: 'neutral',
  },
  {
    id: 'AT00041',
    location: 'HO-Head Office',
    nextApprover: 'Ms Win Sandar',
    avatarTone: 'mint',
  },
  {
    id: 'AT00042',
    location: 'HO-Head Office',
    nextApprover: 'Ms. Hnin Wut Yee',
    avatarTone: 'neutral',
  },
]

export function findStatById(statId: string) {
  return dashboardStats.find((item) => item.id === statId) ?? null
}

export function findTransferById(transferId: string) {
  return assetTransfers.find((item) => item.id === transferId) ?? null
}
