export type BudgetItem = {
    id: string
    payee: string
    createdAt: string
    procurementType: string
    amount: number
    remainingBalance: number
    status: string
    statusValue: number
    deptName?: string
    fundName?: string
    hasLiability?: boolean
}

export interface Department {
    dept_id: string
    dept_name: string
}

export interface Fund {
    fund_id: number
    fund_name: string
    budget: number
}

export interface BudgetUsage {
    fundId: number
    fundName: string
    totalBudget: number
    allocatedBudget: number
    usedAmount: number
    remaining: number
    percentageUsed: number
    approvedAmount: number
    paidViaDebit: number
    paidViaCredit: number
    percentageApproved: number
    percentagePaidDebit: number
    percentagePaidCredit: number
}
