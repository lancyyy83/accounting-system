import { useState, useEffect } from 'react'

type BudgetItem = {
    id: string
    payee: string
    createdAt: string
    procurementType: string
    amount: number
    deptName?: string
    fundName?: string
}

interface Department {
    dept_id: string
    dept_name: string
}

interface Fund {
    fund_id: number
    fund_name: string
    budget: number
}

interface BudgetUsage {
    fundId: number
    fundName: string
    totalBudget: number
    usedAmount: number
    remaining: number
    percentageUsed: number
}

function Content() {
    const [search, setSearch] = useState('')
    const [viewingItem, setViewingItem] = useState<any | null>(null)
    const [departments, setDepartments] = useState<Department[]>([])
    const [funds, setFunds] = useState<Fund[]>([])
    const [selectedFundId, setSelectedFundId] = useState('')
    const [selectedDeptId, setSelectedDeptId] = useState('')
    const [data, setData] = useState<BudgetItem[]>([])
    const [budgetUsage, setBudgetUsage] = useState<BudgetUsage | null>(null)
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        fetchFunds()
        fetchDepartments()
    }, [])

    useEffect(() => {
        if (selectedFundId || selectedDeptId || search) {
            fetchExpenses()
        }
    }, [selectedFundId, selectedDeptId, search])

    useEffect(() => {
        if (selectedFundId) {
            fetchBudgetUsage()
        }
    }, [selectedFundId, selectedDeptId])

    const fetchDepartments = async () => {
        try {
            const response = await fetch('http://localhost:3001/api/departments')
            const data = await response.json()
            setDepartments(data)
        } catch (error) {
            console.error('Error fetching departments:', error)
        }
    }

    const fetchFunds = async () => {
        try {
            const response = await fetch('http://localhost:3001/api/funds')
            const data = await response.json()
            setFunds(data)
        } catch (error) {
            console.error('Error fetching funds:', error)
        }
    }

    const fetchExpenses = async () => {
        try {
            setLoading(true)
            const params = new URLSearchParams()
            if (selectedFundId) params.append('fundId', selectedFundId)
            if (selectedDeptId) params.append('deptId', selectedDeptId)
            if (search) params.append('search', search)

            const response = await fetch(
                `http://localhost:3001/api/budget-monitoring/expenses?${params}`
            )
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }
            
            const data = await response.json()
            setData(data)
        } catch (error) {
            console.error('Error fetching expenses:', error)
            setData([])
        } finally {
            setLoading(false)
        }
    }

    const fetchBudgetUsage = async () => {
        try {
            const params = new URLSearchParams()
            if (selectedFundId) params.append('fundId', selectedFundId)
            if (selectedDeptId) params.append('deptId', selectedDeptId)

            const response = await fetch(`http://localhost:3001/api/budget-monitoring/budget-usage?${params}`)
            const data = await response.json()
            setBudgetUsage(data)
        } catch (error) {
            console.error('Error fetching budget usage:', error)
            setBudgetUsage(null)
        }
    }

    const handleViewDetails = async (item: BudgetItem) => {
        try {
            const response = await fetch(
                `http://localhost:3001/api/budget-monitoring/expenses/${item.id}`
            )
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }
            
            const details = await response.json()
            setViewingItem(details)
        } catch (error) {
            console.error('Error fetching expense details:', error)
            alert('Failed to load expense details. Please try again.')
        }
    }

    const filteredData = data

    return (
        <div className="page-surface">
            <div className="content-wrapper">
                <div className="budget-monitoring shadow-main">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <div>
                            <h5 className="text bold">Budget Monitoring</h5>
                            <small className="text-muted">
                                Track Expenses and Manage Allocated Budget
                            </small>
                        </div>

                        <div className="text-end">
                            <small className="text-muted">Budget Used</small>
                            <div className="fw-semibold">
                                {budgetUsage ? (
                                    <>
                                        ₱ {budgetUsage.usedAmount.toLocaleString()} / ₱{' '}
                                        {budgetUsage.totalBudget.toLocaleString()}
                                    </>
                                ) : (
                                    'Select a fund to view budget'
                                )}
                            </div>
                            {budgetUsage && (
                                <div
                                    className="progress mt-1"
                                    style={{ width: '220px', height: '6px' }}
                                >
                                    <div
                                        className="progress-bar bg-success"
                                        style={{ width: `${budgetUsage.percentageUsed}%` }}
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="d-flex align-items-end gap-3 mb-3 flex-wrap">
                        <div
                            className="position-relative"
                            style={{ width: '280px' }}
                        >
                            <input
                                type="text"
                                className="form-control ps-5 rounded-pill"
                                placeholder="Search expenses..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                            <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                        </div>

                        <div className="filter-group">
                            <label className="filter-label">
                                <i className="bi bi-wallet2 me-1"></i>
                                Fund
                            </label>
                            <select
                                className="form-control filter-select"
                                value={selectedFundId}
                                onChange={(e) => setSelectedFundId(e.target.value)}
                            >
                                <option value="">Select Fund</option>
                                {funds.map((fund) => (
                                    <option key={fund.fund_id} value={fund.fund_id}>
                                        {fund.fund_name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="filter-group">
                            <label className="filter-label">
                                <i className="bi bi-building me-1"></i>
                                Department
                            </label>
                            <select
                                className="form-control filter-select"
                                value={selectedDeptId}
                                onChange={(e) => setSelectedDeptId(e.target.value)}
                            >
                                <option value="">Select Department</option>
                                {departments.map((dept) => (
                                    <option key={dept.dept_id} value={dept.dept_id}>
                                        {dept.dept_name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="rounded-4">
                        <div className="table-responsive">
                            <table className="table align-middle mb-0">
                                <thead className="table-header-green">
                                    <tr>
                                        <th></th>
                                        <th>ID</th>
                                        <th>Payee</th>
                                        <th>Created At</th>
                                        <th>Procurement Type</th>
                                        <th className="text-end">Amount</th>
                                        <th className="text-center">Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {loading ? (
                                        <tr>
                                            <td
                                                colSpan={7}
                                                className="text-center text-muted py-4"
                                            >
                                                Loading...
                                            </td>
                                        </tr>
                                    ) : filteredData.length > 0 ? (
                                        filteredData.map((item) => (
                                            <tr key={item.id}>
                                                <td>
                                                    <input
                                                        type="checkbox"
                                                        className="form-check-input"
                                                    />
                                                </td>
                                                <td className="fw-medium">
                                                    {item.id}
                                                </td>
                                                <td className="text-muted">
                                                    {item.payee}
                                                </td>
                                                <td className="text-muted">
                                                    {item.createdAt}
                                                </td>
                                                <td>{item.procurementType}</td>
                                                <td className="text-end fw-semibold">
                                                    ₱ {item.amount.toLocaleString()}
                                                </td>
                                                <td className="text-center">
                                                    <button
                                                        className="btn btn-sm edit-btn px-3"
                                                        onClick={() =>
                                                            handleViewDetails(item)
                                                        }
                                                    >
                                                        <i className="bi bi-eye me-1"></i>
                                                        View
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td
                                                colSpan={7}
                                                className="text-center text-muted py-4"
                                            >
                                                {selectedFundId || selectedDeptId
                                                    ? 'No Expenses Found'
                                                    : 'Select a fund or department to view expenses'}
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {viewingItem && (
                        <>
                            <div
                                className="modal fade show d-block"
                                tabIndex={-1}
                            >
                                <div
                                    className="modal-dialog modal-dialog-centered"
                                    style={{ maxWidth: '380px' }}
                                >
                                    <div className="modal-content rounded-4 border-0 shadow">
                                        <div className="modal-header">
                                            <h5 className="modal-title">
                                                View Expense
                                            </h5>
                                            <button
                                                className="btn-close"
                                                onClick={() =>
                                                    setViewingItem(null)
                                                }
                                            />
                                        </div>

<div className="modal-body" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                                        <div className="mb-3">
                                            <label className="form-label fw-bold">
                                                OBR ID
                                            </label>
                                            <input
                                                className="form-control"
                                                value={viewingItem.obr_id || 'N/A'}
                                                readOnly
                                            />
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label fw-bold">
                                                Payee
                                            </label>
                                            <input
                                                className="form-control"
                                                value={viewingItem.payee || 'N/A'}
                                                readOnly
                                            />
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label fw-bold">
                                                Department
                                            </label>
                                            <input
                                                className="form-control"
                                                value={viewingItem.dept_name || 'N/A'}
                                                readOnly
                                            />
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label fw-bold">
                                                Fund
                                            </label>
                                            <input
                                                className="form-control"
                                                value={viewingItem.fund_name || 'N/A'}
                                                readOnly
                                            />
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label fw-bold">
                                                Procurement Type
                                            </label>
                                            <input
                                                className="form-control"
                                                value={viewingItem.procurement_type || 'N/A'}
                                                readOnly
                                            />
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label fw-bold">
                                                Purpose
                                            </label>
                                            <textarea
                                                className="form-control"
                                                value={viewingItem.purpose || 'N/A'}
                                                rows={3}
                                                readOnly
                                            />
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label fw-bold">
                                                Amount
                                            </label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={`₱ ${parseFloat(viewingItem.amount || 0).toLocaleString()}`}
                                                readOnly
                                            />
                                        </div>

                                        {viewingItem.lineItems &&
                                            viewingItem.lineItems.length > 0 && (
                                                <div className="mb-3">
                                                    <label className="form-label fw-bold">
                                                        Line Items
                                                    </label>
                                                    <div className="table-responsive">
                                                        <table className="table table-sm table-bordered">
                                                            <thead className="table-light">
                                                                <tr>
                                                                    <th>Particulars</th>
                                                                    <th>UACS Code</th>
                                                                    <th className="text-end">
                                                                        Amount
                                                                    </th>
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {viewingItem.lineItems.map(
                                                                    (item: any) => (
                                                                        <tr
                                                                            key={
                                                                                item.line_number
                                                                            }
                                                                        >
                                                                            <td>
                                                                                {
                                                                                    item.particulars
                                                                                }
                                                                            </td>
                                                                            <td>
                                                                                {
                                                                                    item.uacs_code
                                                                                }
                                                                            </td>
                                                                            <td className="text-end">
                                                                                ₱{' '}
                                                                                {parseFloat(
                                                                                    item.amount ||
                                                                                        0,
                                                                                ).toLocaleString()}
                                                                            </td>
                                                                        </tr>
                                                                    ),
                                                                )}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="modal-footer">
                                            <button
                                                className="btn btn-primary"
                                                onClick={() =>
                                                    setViewingItem(null)
                                                }
                                            >
                                                Close
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="modal-backdrop fade show"></div>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}

export default Content
