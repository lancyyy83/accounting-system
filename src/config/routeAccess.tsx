// Route access configuration based on user access levels
// Level 0 - Admin
// Level 1 - Approver
// Level 2 - Verifier
// Level 3 - Encoder

export interface ActionPermissions {
    approvalQueue: {
        canMoveToFinal: boolean
        canApproveFinal: boolean
        canReject: boolean
        canReturnForVerification: boolean
    }
    obligationRequest: { canCreate: boolean }
    transactionEntry: { canCreate: boolean }
    assetRegistry: { canRegister: boolean }
    liabilities: { canMarkPaid: boolean }
    reports: { canGenerate: boolean }
}

export interface AccessPolicy {
    roles: Record<number, { label: string; routes: string[]; actions: ActionPermissions }>
}

export interface RouteAccess {
    path: string
    allowedLevels: number[]
}

export const defaultAccessPolicy: AccessPolicy = {
    roles: {
        0: {
            label: 'Admin',
            routes: [
                '/dashboard',
                '/budget-monitoring',
                '/obligation-requests',
                '/transaction-entry',
                '/approval-queue',
                '/asset-registry',
                '/reports-gallery',
                '/liabilities',
                '/general-ledger',
                '/settings',
                '/settings/general',
                '/settings/charts',
                '/settings/assets-depreciation',
                '/settings/budget-control',
                '/settings/work-flow',
                '/settings/transaction-rules',
                '/settings/user-management',
                '/settings/audit-trail',
                '/settings/user-logs',
                '/settings/departments',
                '/settings/vendors',
                '/accounts-payable',
                '/charts-of-accounts',
            ],
            actions: {
                approvalQueue: {
                    canMoveToFinal: true,
                    canApproveFinal: true,
                    canReject: true,
                    canReturnForVerification: true,
                },
                obligationRequest: { canCreate: true },
                transactionEntry: { canCreate: true },
                assetRegistry: { canRegister: true },
                liabilities: { canMarkPaid: true },
                reports: { canGenerate: true },
            },
        },
        1: {
            label: 'Approver',
            routes: ['/dashboard', '/budget-monitoring', '/approval-queue', '/asset-registry', '/reports-gallery', '/liabilities', '/settings', '/settings/general', '/settings/charts', '/settings/assets-depreciation', '/settings/budget-control', '/settings/work-flow', '/settings/transaction-rules', '/settings/user-management', '/settings/audit-trail', '/settings/user-logs', '/settings/departments', '/general-ledger', '/accounts-payable', 'charts-of-accounts'],
            actions: {
                approvalQueue: {
                    canMoveToFinal: false,
                    canApproveFinal: true,
                    canReject: true,
                    canReturnForVerification: false,
                },
                obligationRequest: { canCreate: false },
                transactionEntry: { canCreate: false },
                assetRegistry: { canRegister: false },
                liabilities: { canMarkPaid: true },
                reports: { canGenerate: true },
            },
        },
        2: {
            label: 'Verifier',
            routes: ['/dashboard', '/budget-monitoring', '/approval-queue', '/asset-registry', '/reports-gallery', '/liabilities', '/general-ledger', '/accounts-payable', 'charts-of-accounts'],
            actions: {
                approvalQueue: {
                    canMoveToFinal: true,
                    canApproveFinal: false,
                    canReject: false,
                    canReturnForVerification: false,
                },
                obligationRequest: { canCreate: false },
                transactionEntry: { canCreate: false },
                assetRegistry: { canRegister: false },
                liabilities: { canMarkPaid: false },
                reports: { canGenerate: true },
            },
        },
        3: {
            label: 'Encoder',
            routes: ['/dashboard', '/asset-registry', '/obligation-requests', '/transaction-entry', '/reports-gallery', '/general-ledger'],
            actions: {
                approvalQueue: {
                    canMoveToFinal: false,
                    canApproveFinal: false,
                    canReject: false,
                    canReturnForVerification: false,
                },
                obligationRequest: { canCreate: true },
                transactionEntry: { canCreate: true },
                assetRegistry: { canRegister: true },
                liabilities: { canMarkPaid: false },
                reports: { canGenerate: true },
            },
        },
    },
}

export const routeAccessConfig: RouteAccess[] = Object.entries(defaultAccessPolicy.roles).reduce<RouteAccess[]>((acc, [level, role]) => {
    role.routes.forEach((path) => {
        const existing = acc.find((route) => route.path === path)
        if (existing) {
            existing.allowedLevels.push(Number(level))
        } else {
            acc.push({ path, allowedLevels: [Number(level)] })
        }
    })
    return acc
}, [])

export const getAccessPolicy = (): AccessPolicy => {
    const policyStr = localStorage.getItem('accessPolicy')
    if (!policyStr) return defaultAccessPolicy

    try {
        return JSON.parse(policyStr) as AccessPolicy
    } catch {
        return defaultAccessPolicy
    }
}

export const hasAccess = (path: string, userAccessLevel: number): boolean => {
    const policy = getAccessPolicy()
    const role = policy.roles?.[userAccessLevel]

    // Check stored policy first
    if (role?.routes && role.routes.includes(path)) {
        return true
    }

    // Fallback to default policy (helpful when new routes are added before logout)
    const defaultRole = defaultAccessPolicy.roles?.[userAccessLevel]
    if (defaultRole?.routes && defaultRole.routes.includes(path)) {
        return true
    }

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

export const getActionPermissions = (userAccessLevel: number | null): ActionPermissions | null => {
    if (userAccessLevel === null) return null
    const policy = getAccessPolicy()
    return policy.roles?.[userAccessLevel]?.actions ?? null
}

export const getCurrentUserActionPermissions = (): ActionPermissions | null => {
    return getActionPermissions(getUserAccessLevel())
}
