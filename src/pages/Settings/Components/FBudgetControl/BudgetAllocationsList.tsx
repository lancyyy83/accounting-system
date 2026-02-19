import { useState, useEffect } from 'react'
import { API_BASE_URL } from '../../../../config/api'

interface BudgetAllocation {
    id: number
    fund_id: number
    dept_id: string
    allocated_amount: number
    start_date: string
    end_date: string
    created_at: string
    fund_name: string
    dept_name: string
}

interface Fund {
    fund_id: number
    fund_name: string
    total_budget_amount: number
}

interface BudgetAllocationsListProps {
    fund: Fund
    onEdit: (allocation: BudgetAllocation) => void
    onBack: () => void
    onRefresh?: boolean
}

function BudgetAllocationsList({ fund, onEdit, onBack, onRefresh }: BudgetAllocationsListProps) {
    const [allocations, setAllocations] = useState<BudgetAllocation[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const fetchAllocations = async () => {
        try {
            setLoading(true)
            const response = await fetch(`${API_BASE_URL}/budget-allocations/fund/${fund.fund_id}`)
            if (!response.ok) throw new Error('Failed to fetch budget allocations')
            const data = await response.json()
            setAllocations(data)
            setError('')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load budget allocations')
            console.error('Error fetching budget allocations:', err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchAllocations()
    }, [onRefresh, fund.fund_id])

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

    const getTotalAllocated = () => {
        return allocations.reduce((sum, allocation) => sum + parseFloat(allocation.allocated_amount.toString()), 0)
    }

    const getRemainingBudget = () => {
        return fund.total_budget_amount - getTotalAllocated()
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
                <div>
                    <button className="btn btn-outline-primary btn-sm mb-2" onClick={onBack}>
                        <i className="bi bi-arrow-left"></i> Back to Funds
                    </button>
                    <h4 className="text bold mb-0">Budget Allocations - {fund.fund_name}</h4>
                </div>
                <button className="btn btn-outline-primary btn-sm" onClick={fetchAllocations}>
                    <i className="bi bi-arrow-clockwise"></i> Refresh
                </button>
            </div>

            {/* Budget Summary */}
            <div className="row mb-4">
                <div className="col-md-4">
                    <div className="p-3 bg-light rounded">
                        <small className="text-muted d-block mb-1">Total Budget</small>
                        <h5 className="text bold mb-0">{formatCurrency(fund.total_budget_amount)}</h5>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="p-3 bg-light rounded">
                        <small className="text-muted d-block mb-1">Total Allocated</small>
                        <h5 className="text bold mb-0">{formatCurrency(getTotalAllocated())}</h5>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className={`p-3 rounded ${getRemainingBudget() < 0 ? 'bg-danger bg-opacity-10' : 'bg-success bg-opacity-10'}`}>
                        <small className={`d-block mb-1 ${getRemainingBudget() < 0 ? 'text-white' : 'text-white'}`} style={{ fontWeight: 500 }}>
                            Remaining Budget
                        </small>
                        <h5 className={`text bold mb-0 ${getRemainingBudget() < 0 ? 'text-white' : 'text-white'}`}>{formatCurrency(getRemainingBudget())}</h5>
                    </div>
                </div>
            </div>

            {allocations.length === 0 ? (
                <div className="text-center py-5 text-muted">
                    <p>No budget allocations found for this fund</p>
                </div>
            ) : (
                <div className="table-responsive">
                    <table className="table table-hover">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Department</th>
                                <th>Allocated Amount</th>
                                <th>Start Date</th>
                                <th>End Date</th>
                                <th>Created At</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {allocations.map((allocation) => (
                                <tr key={allocation.id}>
                                    <td>{allocation.id}</td>
                                    <td>{allocation.dept_name}</td>
                                    <td>{formatCurrency(allocation.allocated_amount)}</td>
                                    <td>{formatDate(allocation.start_date)}</td>
                                    <td>{formatDate(allocation.end_date)}</td>
                                    <td>{formatDate(allocation.created_at)}</td>
                                    <td>
                                        <button className="btn btn-sm btn-outline-primary" onClick={() => onEdit(allocation)}>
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

export default BudgetAllocationsList
