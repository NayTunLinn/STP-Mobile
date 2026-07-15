const approvalsChangedStorageKey = 'cuscen.mobile.approvalsChanged'

export function markDashboardApprovalsChanged() {
  window.sessionStorage.setItem(approvalsChangedStorageKey, '1')
}

export function consumeDashboardApprovalsChanged() {
  const hasChanged = window.sessionStorage.getItem(approvalsChangedStorageKey) === '1'

  if (hasChanged) {
    window.sessionStorage.removeItem(approvalsChangedStorageKey)
  }

  return hasChanged
}
