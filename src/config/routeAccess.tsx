// Route access configuration based on user access levels
// Level 0 - Approver
// Level 1 - Verifier
// Level 2 - Encoder

export interface RouteAccess {
    path: string
    allowedLevels: number[]
}

export const routeAccessConfig: RouteAccess[] = [
    { path: '/dashboard', allowedLevels: [0, 1, 2] },
    { path: '/budget-monitoring', allowedLevels: [0, 1, 2] },
    { path: '/obligation-requests', allowedLevels: [0, 1, 2] },
    { path: '/transaction-entry', allowedLevels: [0, 1, 2] },
    { path: '/approval-queue', allowedLevels: [0] },
    { path: '/asset-registry', allowedLevels: [0, 1, 2] },
    { path: '/reports-gallery', allowedLevels: [0, 1, 2] },
    { path: '/liabilities', allowedLevels: [0] },
    { path: '/settings', allowedLevels: [0] },
    { path: '/settings/general', allowedLevels: [0] },
    { path: '/settings/charts', allowedLevels: [0] },
    { path: '/settings/assets-depreciation', allowedLevels: [0] },
    { path: '/settings/budget-control', allowedLevels: [0] },
    { path: '/settings/work-flow', allowedLevels: [0] },
    { path: '/settings/transaction-rules', allowedLevels: [0] },
    { path: '/settings/user-management', allowedLevels: [0] },
    { path: '/settings/audit-trail', allowedLevels: [0] },
    { path: '/settings/user-logs', allowedLevels: [0] },
    { path: '/settings/departments', allowedLevels: [0] },
    { path: '/settings/vendors', allowedLevels: [0] },
]

export const hasAccess = (path: string, userAccessLevel: number): boolean => {
    const route = routeAccessConfig.find((r) => r.path === path)
    if (!route) return false
    return route.allowedLevels.includes(userAccessLevel)
}

export const getUserAccessLevel = (): number | null => {
    const userStr = localStorage.getItem('user')
    if (!userStr) return null

    try {
        const user = JSON.parse(userStr)
        return user.access_level ?? null
    } catch {
        return null
    }
}
