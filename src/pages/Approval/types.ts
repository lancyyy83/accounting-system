export interface DataItem {
    id: number | string
    jevNo: string
    date: string
    uacsCode: string
    description: string
    amount: string
    status?: 'pending' | 'final'
    type: 'OBR' | 'JEV'
}

export interface ObrLineItem {
    line_id?: number
    obr_id?: string
    particulars: string
    uacs_code: string
    description?: string
    quantity?: number
    amount: number
    line_number?: number
}

export interface ObligationDetail {
    obr_id: string
    dept_id: string
    dept_name: string
    fund_name: string
    branch_name?: string
    payee: string
    fund_cluster_code: string
    address: string
    mfo_pap: string
    purpose: string
    amount: number
    remaining_balance?: number
    procurement_type: string
    created_at: string
    created_by?: string
    verified_by?: string
    verified_at?: string
    approved_by?: string
    approved_at?: string
    rejected_by?: string
    rejected_at?: string
    reject_msg?: string
    lineItems?: ObrLineItem[]
}
