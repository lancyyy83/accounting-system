import { API_BASE_URL } from '../../../../config/api'
import { useState, useEffect } from 'react'

interface Fund {
    fund_id: number
    fund_name: string
    fund_type: string
    total_budget_amount: number
    branch_id?: string
    branch_name?: string
    created_at: string
}

interface FundsListProps {
    onEdit: (fund: Fund) => void
    onViewAllocations: (fund: Fund) => void
    onRefresh?: boolean
}

function FundsList({ onEdit, onViewAllocations, onRefresh }: FundsListProps) {
    const [funds, setFunds] = useState<Fund[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const fetchFunds = async () => {
        try {
            setLoading(true)
            const response = await fetch(`${API_BASE_URL}/funds`)
            if (!response.ok) throw new Error('Failed to fetch funds')
            const data = await response.json()
            setFunds(data)
            setError('')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load funds')
            console.error('Error fetching funds:', err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchFunds()
    }, [onRefresh])

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'PHP',
        }).format(amount)
    }

    const formatDate = (dateString: string) => {
        const date = new Date(dateString)
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        })
    }

    if (loading) {
        return (
            <div className="settings-card p-4">
                <div className="text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="settings-card p-4">
                <div className="alert alert-danger">{error}</div>
            </div>
        )
    }

    return (
        <div className="settings-card p-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="text bold mb-0">Funds List</h4>
                <button className="btn btn-outline-primary btn-sm" onClick={fetchFunds}>
                    <i className="bi bi-arrow-clockwise"></i> Refresh
                </button>
            </div>

            {funds.length === 0 ? (
                <div className="text-center py-5 text-muted">
                    <p>No funds found</p>
                </div>
            ) : (
                <div className="table-responsive">
                    <table className="table table-hover">
                        <thead>
                            <tr>
                                <th>Fund ID</th>
                                <th>Fund Name</th>
                                <th>Branch</th>
                                <th>Type</th>
                                <th>Total Budget Amount</th>
                                <th>Created At</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {funds.map((fund) => (
                                <tr key={fund.fund_id}>
                                    <td>{fund.fund_id}</td>
                                    <td>{fund.fund_name}</td>
                                    <td>{fund.branch_name || <small className="text-muted">No Branch</small>}</td>
                                    <td>
                                        <span className={`badge ${fund.fund_type === 'Charity' ? 'bg-info' : fund.fund_type === 'Operation' ? 'bg-success' : 'bg-warning'}`}>{fund.fund_type || 'N/A'}</span>
                                    </td>
                                    <td>{formatCurrency(fund.total_budget_amount)}</td>
                                    <td>{formatDate(fund.created_at)}</td>
                                    <td>
                                        <button className="btn btn-sm btn-outline-primary me-2" onClick={() => onViewAllocations(fund)}>
                                            <i className="bi bi-cash-stack"></i> Allocations
                                        </button>
                                        <button className="btn btn-sm btn-outline-primary" onClick={() => onEdit(fund)}>
                                            <i className="bi bi-pencil"></i> Edit
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}

export default FundsList
