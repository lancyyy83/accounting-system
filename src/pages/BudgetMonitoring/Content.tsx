import { useState, useEffect } from 'react'

type BudgetItem = {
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

function Content() {
    const [search, setSearch] = useState('')
    const [viewingItem, setViewingItem] = useState<any | null>(null)
    const [departments, setDepartments] = useState<Department[]>([])
    const [funds, setFunds] = useState<Fund[]>([])
    const [selectedFundId, setSelectedFundId] = useState('')
    const [selectedDeptId, setSelectedDeptId] = useState('')
    const [selectedStatus, setSelectedStatus] = useState('')
    const [data, setData] = useState<BudgetItem[]>([])
    const [budgetUsage, setBudgetUsage] = useState<BudgetUsage | null>(null)
    const [loading, setLoading] = useState(false)
    const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set())
    const [showTooltip, setShowTooltip] = useState(false)
    const [viewingJev, setViewingJev] = useState<any | null>(null)

    useEffect(() => {
        fetchFunds()
        fetchDepartments()
    }, [])

    useEffect(() => {
        // Fetch departments filtered by selected fund
        fetchDepartments()
        // Reset department selection when fund changes
        if (selectedFundId) {
            setSelectedDeptId('')
        }
    }, [selectedFundId])

    useEffect(() => {
        // Clear checked items when status filter changes away from Pending
        if (selectedStatus !== '0') {
            setCheckedItems(new Set())
        }
    }, [selectedStatus])

    useEffect(() => {
        if (selectedFundId || selectedDeptId || search || selectedStatus) {
            fetchExpenses()
        }
    }, [selectedFundId, selectedDeptId, search, selectedStatus])

    useEffect(() => {
        if (selectedFundId) {
            fetchBudgetUsage()
        }
    }, [selectedFundId, selectedDeptId])

    const fetchDepartments = async () => {
        try {
            const params = new URLSearchParams()
            if (selectedFundId) {
                params.append('fundId', selectedFundId)
            }
            
            const url = `http://localhost:3001/api/budget-monitoring/departments-by-fund?${params}`
            const response = await fetch(url)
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
            if (selectedStatus !== '') params.append('status', selectedStatus)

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

    const handleViewJev = async (jevId: string) => {
        try {
            // Close the OBR modal to avoid overlapping
            setViewingItem(null)
            
            const response = await fetch(
                `http://localhost:3001/api/budget-monitoring/jev/${jevId}`
            )
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }
            
            const details = await response.json()
            setViewingJev(details)
        } catch (error) {
            console.error('Error fetching JEV details:', error)
            alert('Failed to load JEV details. Please try again.')
        }
    }

    const handleCheckboxChange = (itemId: string) => {
        setCheckedItems(prev => {
            const newSet = new Set(prev)
            if (newSet.has(itemId)) {
                newSet.delete(itemId)
            } else {
                newSet.add(itemId)
            }
            return newSet
        })
    }

    const handleCheckAll = () => {
        if (checkedItems.size === data.length) {
            setCheckedItems(new Set())
        } else {
            setCheckedItems(new Set(data.map(item => item.id)))
        }
    }

    // Calculate simulated approved amount from checked pending items
    const simulatedApprovedAmount = Array.from(checkedItems).reduce((sum, itemId) => {
        const item = data.find(d => d.id === itemId)
        return sum + (item?.amount || 0)
    }, 0)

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

                        <div className="d-flex gap-4 align-items-center">
                            {budgetUsage && (
                                <>
                                    <div className="text-end">
                                        <small className="text-muted d-block">
                                            Total Budget - {budgetUsage.fundName}
                                        </small>
                                        <div className="fw-semibold fs-5">
                                            ₱ {budgetUsage.totalBudget.toLocaleString()}
                                        </div>
                                    </div>
                                    
                                    {selectedDeptId && (
                                        <>
                                            <div style={{ borderLeft: '2px solid #dee2e6', height: '40px' }}></div>
                                            <div className="text-end">
                                                <small className="text-muted d-block">
                                                    Allocated Budget - {departments.find(d => d.dept_id === selectedDeptId)?.dept_name || 'Department'}
                                                </small>
                                                <div className="fw-semibold">
                                                    <span className={selectedStatus === '0' && simulatedApprovedAmount > 0 ? 'text-warning' : ''}>
                                                        ₱ {(budgetUsage.approvedAmount + (selectedStatus === '0' ? simulatedApprovedAmount : 0)).toLocaleString()}
                                                    </span>{' '}
                                                    / ₱ {budgetUsage.allocatedBudget.toLocaleString()}
                                                </div>
                                                
                                                {/* Multi-layered Progress Bar */}
                                                <div 
                                                    className="position-relative mt-2" 
                                                    style={{ width: '220px', height: '24px' }}
                                                    onMouseEnter={() => setShowTooltip(true)}
                                                    onMouseLeave={() => setShowTooltip(false)}
                                                >
                                                    {/* Tooltip */}
                                                    {showTooltip && (
                                                        <div
                                                            className="position-absolute bg-dark text-white rounded p-2 shadow"
                                                            style={{
                                                                bottom: '32px',
                                                                left: '50%',
                                                                transform: 'translateX(-50%)',
                                                                zIndex: 1000,
                                                                whiteSpace: 'nowrap',
                                                                fontSize: '0.75rem'
                                                            }}
                                                        >
                                                            <div className="fw-bold mb-1 border-bottom pb-1">Budget Breakdown</div>
                                                            <div className="d-flex justify-content-between gap-3 mb-1">
                                                                <span>Allocated Budget:</span>
                                                                <span className="fw-semibold">₱{budgetUsage.allocatedBudget.toLocaleString()}</span>
                                                            </div>
                                                            <div className="d-flex justify-content-between gap-3 mb-1">
                                                                <span>
                                                                    <span style={{ display: 'inline-block', width: '10px', height: '10px', backgroundColor: '#6c757d', borderRadius: '2px', marginRight: '4px' }}></span>
                                                                    Approved:
                                                                </span>
                                                                <span className="fw-semibold">₱{budgetUsage.approvedAmount.toLocaleString()}</span>
                                                            </div>
                                                            {simulatedApprovedAmount > 0 && (
                                                                <div className="d-flex justify-content-between gap-3 mb-1 text-warning">
                                                                    <span className="ms-3">+ Simulated:</span>
                                                                    <span className="fw-semibold">₱{simulatedApprovedAmount.toLocaleString()}</span>
                                                                </div>
                                                            )}
                                                            <div className="d-flex justify-content-between gap-3 mb-1">
                                                                <span>
                                                                    <span style={{ display: 'inline-block', width: '10px', height: '10px', backgroundColor: '#28a745', borderRadius: '2px', marginRight: '4px' }}></span>
                                                                    Paid (Debit):
                                                                </span>
                                                                <span className="fw-semibold">₱{budgetUsage.paidViaDebit.toLocaleString()}</span>
                                                            </div>
                                                            <div className="d-flex justify-content-between gap-3 mb-1">
                                                                <span>
                                                                    <span style={{ display: 'inline-block', width: '10px', height: '10px', backgroundColor: '#dc3545', borderRadius: '2px', marginRight: '4px' }}></span>
                                                                    Paid (Credit):
                                                                </span>
                                                                <span className="fw-semibold">₱{budgetUsage.paidViaCredit.toLocaleString()}</span>
                                                            </div>
                                                            <div className="border-top pt-1 mt-1">
                                                                <div className="d-flex justify-content-between gap-3">
                                                                    <span>Remaining:</span>
                                                                    <span className="fw-semibold">₱{(budgetUsage.allocatedBudget - budgetUsage.approvedAmount - simulatedApprovedAmount).toLocaleString()}</span>
                                                                </div>
                                                            </div>
                                                            {/* Tooltip arrow */}
                                                            <div
                                                                style={{
                                                                    position: 'absolute',
                                                                    bottom: '-6px',
                                                                    left: '50%',
                                                                    transform: 'translateX(-50%)',
                                                                    width: 0,
                                                                    height: 0,
                                                                    borderLeft: '6px solid transparent',
                                                                    borderRight: '6px solid transparent',
                                                                    borderTop: '6px solid #343a40'
                                                                }}
                                                            />
                                                        </div>
                                                    )}
                                                    
                                                    {/* Progress Bar Container */}
                                                    <div style={{ width: '100%', height: '100%', backgroundColor: '#e9ecef', borderRadius: '4px', position: 'relative' }}>
                                                        {/* Approved (Gray) - includes simulated */}
                                                        <div
                                                            className="position-absolute"
                                                            style={{
                                                                width: `${Math.min(100, ((budgetUsage.approvedAmount + simulatedApprovedAmount) / budgetUsage.allocatedBudget) * 100)}%`,
                                                                height: '100%',
                                                                backgroundColor: '#6c757d',
                                                                borderRadius: '4px',
                                                                transition: 'width 0.3s ease'
                                                            }}
                                                        />
                                                        
                                                        {/* Paid via Credit (Red) - liabilities */}
                                                        <div
                                                            className="position-absolute"
                                                            style={{
                                                                width: `${Math.min(100, (budgetUsage.paidViaCredit / budgetUsage.allocatedBudget) * 100)}%`,
                                                                height: '100%',
                                                                backgroundColor: '#dc3545',
                                                                borderRadius: '4px',
                                                                transition: 'width 0.3s ease'
                                                            }}
                                                        />
                                                        
                                                        {/* Paid via Debit (Green) - no liabilities */}
                                                        <div
                                                            className="position-absolute"
                                                            style={{
                                                                width: `${Math.min(100, (budgetUsage.paidViaDebit / budgetUsage.allocatedBudget) * 100)}%`,
                                                                height: '100%',
                                                                backgroundColor: '#28a745',
                                                                borderRadius: '4px',
                                                                transition: 'width 0.3s ease'
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                                
                                                {/* Legend */}
                                                <div className="d-flex gap-2 mt-2 justify-content-end" style={{ fontSize: '0.7rem' }}>
                                                    <div className="d-flex align-items-center gap-1">
                                                        <div style={{ width: '10px', height: '10px', backgroundColor: '#6c757d', borderRadius: '2px' }}></div>
                                                        <span>Approved</span>
                                                    </div>
                                                    <div className="d-flex align-items-center gap-1">
                                                        <div style={{ width: '10px', height: '10px', backgroundColor: '#28a745', borderRadius: '2px' }}></div>
                                                        <span>Paid (Debit)</span>
                                                    </div>
                                                    <div className="d-flex align-items-center gap-1">
                                                        <div style={{ width: '10px', height: '10px', backgroundColor: '#dc3545', borderRadius: '2px' }}></div>
                                                        <span>Paid (Credit)</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </>
                            )}
                            {!budgetUsage && (
                                <div className="text-end">
                                    <small className="text-muted">Select a fund to view budget</small>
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

                        <div className="filter-group">
                            <label className="filter-label">
                                <i className="bi bi-flag me-1"></i>
                                Status
                            </label>
                            <select
                                className="form-control filter-select"
                                value={selectedStatus}
                                onChange={(e) => setSelectedStatus(e.target.value)}
                            >
                                <option value="">All Status</option>
                                <option value="0">Pending</option>
                                <option value="3">Approved</option>
                                <option value="4">Paid</option>
                            </select>
                        </div>

                    </div>

                    <div className="rounded-4">
                        <div className="table-responsive">
                            <table className="table align-middle mb-0">
                                <thead className="table-header-green">
                                    <tr>
                                        {selectedStatus === '0' && (
                                            <th className="text-center" style={{ width: '50px' }}>
                                                <input
                                                    type="checkbox"
                                                    className="form-check-input"
                                                    checked={checkedItems.size === data.length && data.length > 0}
                                                    onChange={handleCheckAll}
                                                />
                                            </th>
                                        )}
                                        <th>ID</th>
                                        <th>Payee</th>
                                        <th>Created At</th>
                                        <th>Procurement Type</th>
                                        <th className="text-end">Amount</th>
                                        <th className="text-end">Remaining Balance</th>
                                        <th className="text-center">Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {loading ? (
                                        <tr>
                                            <td
                                                colSpan={selectedStatus === '0' ? 8 : 7}
                                                className="text-center text-muted py-4"
                                            >
                                                Loading...
                                            </td>
                                        </tr>
                                    ) : filteredData.length > 0 ? (
                                        filteredData.map((item) => (
                                            <tr key={item.id}>
                                                {selectedStatus === '0' && (
                                                    <td className="text-center">
                                                        <input
                                                            type="checkbox"
                                                            className="form-check-input"
                                                            checked={checkedItems.has(item.id)}
                                                            onChange={() => handleCheckboxChange(item.id)}
                                                        />
                                                    </td>
                                                )}
                                                <td className="fw-medium">
                                                    {item.id}
                                                </td>
                                                <td className="text-muted">
                                                    {item.payee}
                                                </td>
                                                <td className="text-muted">
                                                    {item.createdAt}
                                                </td>
                                                    <td>
                                                        {item.procurementType}
                                                    </td>
                                                <td className="text-end fw-semibold">
                                                    ₱ {item.amount.toLocaleString()}
                                                </td>
                                                <td className="text-end fw-semibold">
                                                    ₱ {item.remainingBalance.toLocaleString()}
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
                                                colSpan={selectedStatus === '0' ? 8 : 7}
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
                                    className="modal-dialog modal-dialog-centered modal-xl"
                                >
                                    <div className="modal-content rounded-4 border-0 shadow">
                                        <div className="modal-header">
                                            <div>
                                                <h5 className="modal-title">
                                                    {viewingItem.transactionType === 'JEV' 
                                                        ? 'Journal Entry Voucher Details' 
                                                        : 'Obligation Request Details'}
                                                </h5>
                                                <small className="text-muted">
                                                    {viewingItem.transactionType === 'JEV' 
                                                        ? `JEV ID: ${viewingItem.jev_id}` 
                                                        : `OBR ID: ${viewingItem.obr_id}`}
                                                </small>
                                            </div>
                                            <button
                                                className="btn-close"
                                                onClick={() =>
                                                    setViewingItem(null)
                                                }
                                            />
                                        </div>

                                        <div className="modal-body">
                                            <div className="obr-container">
                                                {/* Basic Information */}
                                                <div className="form-section mb-4">
                                                    <h6 className="section-title mb-3">
                                                        <i className="bi bi-info-circle me-2"></i>
                                                        Basic Information
                                                    </h6>
                                                    <div className="row g-3">
                                                        <div className="col-md-4">
                                                            <label className="form-label text-muted small">Date</label>
                                                            <div className="fw-medium">
                                                                {viewingItem.created_at 
                                                                    ? new Date(viewingItem.created_at).toLocaleDateString() 
                                                                    : '—'}
                                                            </div>
                                                        </div>
                                                        <div className="col-md-4">
                                                            <label className="form-label text-muted small">Fund</label>
                                                            <div className="fw-medium">{viewingItem.fund_name || '—'}</div>
                                                        </div>
                                                        <div className="col-md-4">
                                                            <label className="form-label text-muted small">Department</label>
                                                            <div className="fw-medium">{viewingItem.dept_name || '—'}</div>
                                                        </div>
                                                        {viewingItem.transactionType !== 'JEV' && (
                                                            <>
                                                                <div className="col-md-4">
                                                                    <label className="form-label text-muted small">Remaining Balance</label>
                                                                    <div className="fw-medium">
                                                                        {viewingItem.remaining_balance !== null && viewingItem.remaining_balance !== undefined
                                                                            ? `₱${Number(viewingItem.remaining_balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                                                                            : '—'}
                                                                    </div>
                                                                </div>
                                                                <div className="col-md-4">
                                                                    <label className="form-label text-muted small">Created By</label>
                                                                    <div className="fw-medium">{viewingItem.created_by || '—'}</div>
                                                                </div>
                                                                <div className="col-md-4">
                                                                    <label className="form-label text-muted small">Payee</label>
                                                                    <div className="fw-medium">{viewingItem.payee || '—'}</div>
                                                                </div>
                                                                <div className="col-md-4">
                                                                    <label className="form-label text-muted small">Fund Cluster Code</label>
                                                                    <div className="fw-medium">{viewingItem.fund_cluster_code || '—'}</div>
                                                                </div>
                                                                <div className="col-12">
                                                                    <label className="form-label text-muted small">Address</label>
                                                                    <div className="fw-medium">{viewingItem.address || '—'}</div>
                                                                </div>
                                                            </>
                                                        )}
                                                        {viewingItem.transactionType === 'JEV' && (
                                                            <>
                                                                <div className="col-md-4">
                                                                    <label className="form-label text-muted small">JEV Date</label>
                                                                    <div className="fw-medium">
                                                                        {viewingItem.jev_date 
                                                                            ? new Date(viewingItem.jev_date).toLocaleDateString() 
                                                                            : '—'}
                                                                    </div>
                                                                </div>
                                                                <div className="col-md-4">
                                                                    <label className="form-label text-muted small">Related OBR ID</label>
                                                                    <div className="fw-medium">{viewingItem.obr_id || '—'}</div>
                                                                </div>
                                                                <div className="col-md-4">
                                                                    <label className="form-label text-muted small">Payee</label>
                                                                    <div className="fw-medium">{viewingItem.payee || '—'}</div>
                                                                </div>
                                                                <div className="col-md-4">
                                                                    <label className="form-label text-muted small">Remaining Balance</label>
                                                                    <div className="fw-medium">
                                                                        {viewingItem.remaining_balance !== null && viewingItem.remaining_balance !== undefined
                                                                            ? `₱${Number(viewingItem.remaining_balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                                                                            : '—'}
                                                                    </div>
                                                                </div>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Classification */}
                                                {viewingItem.transactionType !== 'JEV' && (
                                                    <div className="form-section mb-4">
                                                        <hr />
                                                        <h6 className="section-title mb-3">
                                                            <i className="bi bi-diagram-3 me-2"></i>
                                                            Classification & Details
                                                        </h6>
                                                        <div className="row g-3">
                                                            <div className="col-md-4">
                                                                <label className="form-label text-muted small">MFO/PAP Code</label>
                                                                <div className="fw-medium">{viewingItem.mfo_pap || '—'}</div>
                                                            </div>
                                                            <div className="col-md-4">
                                                                <label className="form-label text-muted small">Procurement Type</label>
                                                                <div className="fw-medium">{viewingItem.procurement_type || '—'}</div>
                                                            </div>
                                                            <div className="col-12">
                                                                <label className="form-label text-muted small">Purpose</label>
                                                                <div className="fw-medium">{viewingItem.purpose || '—'}</div>
                                                            </div>
                                                        </div>
                                                        <hr />
                                                    </div>
                                                )}

                                                {/* JEV Comments */}
                                                {viewingItem.transactionType === 'JEV' && (
                                                    <div className="form-section mb-4">
                                                        <hr />
                                                        <div className="row g-3">
                                                            <div className="col-12">
                                                                <label className="form-label text-muted small">Comments</label>
                                                                <div className="fw-medium">{viewingItem.comments || '—'}</div>
                                                            </div>
                                                        </div>
                                                        <hr />
                                                    </div>
                                                )}

                                                {/* Line Items */}
                                                <div className="form-section mb-4">
                                                    <h6 className="section-title mb-3">
                                                        <i className="bi bi-list-ul me-2"></i>
                                                        {viewingItem.transactionType === 'JEV' 
                                                            ? 'Journal Entry Lines' 
                                                            : 'Particulars & Amounts'}
                                                    </h6>
                                                    <div className="table-responsive">
                                                        <table className="table table-bordered">
                                                            <thead className="table-light">
                                                                <tr>
                                                                    {viewingItem.transactionType === 'JEV' ? (
                                                                        <>
                                                                            <th>Line</th>
                                                                            <th className="text-end">Debit</th>
                                                                            <th className="text-end">Credit</th>
                                                                        </>
                                                                    ) : (
                                                                        <>
                                                                            <th>Particulars</th>
                                                                            <th>UACS Code</th>
                                                                            <th>Description</th>
                                                                            {viewingItem.procurement_type === 'Goods' && <th>Quantity</th>}
                                                                            <th className="text-end">Amount</th>
                                                                        </>
                                                                    )}
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {viewingItem.lineItems && viewingItem.lineItems.length > 0 ? (
                                                                    viewingItem.lineItems.map((item: any, idx: number) => (
                                                                        <tr key={idx}>
                                                                            {viewingItem.transactionType === 'JEV' ? (
                                                                                <>
                                                                                    <td>{item.line_id || idx + 1}</td>
                                                                                    <td className="text-end">
                                                                                        ₱{Number(item.debit || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                                                    </td>
                                                                                    <td className="text-end">
                                                                                        ₱{Number(item.credit || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                                                    </td>
                                                                                </>
                                                                            ) : (
                                                                                <>
                                                                                    <td>{item.particulars}</td>
                                                                                    <td>{item.uacs_code}</td>
                                                                                    <td>{item.description || '—'}</td>
                                                                                    {viewingItem.procurement_type === 'Goods' && <td>{item.quantity || '—'}</td>}
                                                                                    <td className="text-end">
                                                                                        ₱{Number(item.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                                                    </td>
                                                                                </>
                                                                            )}
                                                                        </tr>
                                                                    ))
                                                                ) : (
                                                                    <tr>
                                                                        <td colSpan={viewingItem.transactionType === 'JEV' ? 3 : (viewingItem.procurement_type === 'Goods' ? 5 : 4)} className="text-center text-muted">
                                                                            No line items available
                                                                        </td>
                                                                    </tr>
                                                                )}
                                                            </tbody>
                                                            {viewingItem.lineItems && viewingItem.lineItems.length > 0 && (
                                                                <tfoot>
                                                                    <tr className="table-light">
                                                                        <td 
                                                                            colSpan={
                                                                                viewingItem.transactionType === 'JEV' 
                                                                                    ? 2 
                                                                                    : (viewingItem.procurement_type === 'Goods' ? 4 : 3)
                                                                            } 
                                                                            className="text-end fw-bold"
                                                                        >
                                                                            Total Amount:
                                                                        </td>
                                                                        <td className="text-end fw-bold">
                                                                            ₱{Number(viewingItem.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                                        </td>
                                                                    </tr>
                                                                </tfoot>
                                                            )}
                                                        </table>
                                                    </div>
                                                </div>

                                                {/* Related JEVs Section - Only show for OBR */}
                                                {viewingItem.transactionType === 'OBR' && viewingItem.relatedJevs && viewingItem.relatedJevs.length > 0 && (
                                                    <div className="form-section mb-4">
                                                        <h6 className="section-title mb-3">
                                                            <i className="bi bi-journal-text me-2"></i>
                                                            Related Journal Entry Vouchers ({viewingItem.relatedJevs.length})
                                                        </h6>
                                                        <div className="table-responsive">
                                                            <table className="table table-hover">
                                                                <thead className="table-light">
                                                                    <tr>
                                                                        <th>JEV ID</th>
                                                                        <th>JEV Date</th>
                                                                        <th>Created At</th>
                                                                        <th>Created By</th>
                                                                        <th>Status</th>
                                                                        <th className="text-center">Action</th>
                                                                    </tr>
                                                                </thead>
                                                                <tbody>
                                                                    {viewingItem.relatedJevs.map((jev: any) => (
                                                                        <tr key={jev.jev_id}>
                                                                            <td className="fw-medium">{jev.jev_id}</td>
                                                                            <td>{jev.jev_date ? new Date(jev.jev_date).toLocaleDateString() : '—'}</td>
                                                                            <td>{new Date(jev.created_at).toLocaleString('en-US', {
                                                                                day: '2-digit',
                                                                                month: 'short',
                                                                                hour: '2-digit',
                                                                                minute: '2-digit',
                                                                                hour12: true
                                                                            })}</td>
                                                                            <td>{jev.first_name && jev.last_name ? `${jev.first_name} ${jev.last_name}` : jev.created_by || '—'}</td>
                                                                            <td>
                                                                                <span className={`badge ${
                                                                                    jev.status === 0 ? 'bg-warning' :
                                                                                    jev.status === 3 ? 'bg-success' :
                                                                                    jev.status === 4 ? 'bg-primary' :
                                                                                    'bg-secondary'
                                                                                }`}>
                                                                                    {jev.status === 0 ? 'Pending' :
                                                                                     jev.status === 3 ? 'Approved' :
                                                                                     jev.status === 4 ? 'Paid' :
                                                                                     'Unknown'}
                                                                                </span>
                                                                            </td>
                                                                            <td className="text-center">
                                                                                <button
                                                                                    className="btn btn-sm btn-outline-primary"
                                                                                    onClick={() => handleViewJev(jev.jev_id)}
                                                                                >
                                                                                    <i className="bi bi-eye me-1"></i>
                                                                                    View Details
                                                                                </button>
                                                                            </td>
                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="modal-footer">
                                            <button 
                                                className="btn btn-outline-primary" 
                                                onClick={() => setViewingItem(null)}
                                            >
                                                <i className="bi bi-x-circle me-1"></i>
                                                Close
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="modal-backdrop fade show"></div>
                        </>
                    )}

                    {/* JEV Detail Modal */}
                    {viewingJev && (
                        <>
                            <div className="modal fade show d-block" tabIndex={-1}>
                                <div className="modal-dialog modal-xl">
                                    <div className="modal-content">
                                        <div className="modal-header bg-primary text-white">
                                            <h5 className="modal-title">
                                                <i className="bi bi-journal-text me-2"></i>
                                                Journal Entry Voucher Details
                                            </h5>
                                            <button type="button" className="btn-close btn-close-white" onClick={() => setViewingJev(null)}></button>
                                        </div>

                                        <div className="modal-body">
                                            <div className="card-body">
                                                {/* Basic Information */}
                                                <div className="form-section mb-4">
                                                    <h6 className="section-title mb-3">
                                                        <i className="bi bi-info-circle me-2"></i>
                                                        Basic Information
                                                    </h6>
                                                    <div className="row g-3">
                                                        <div className="col-md-4">
                                                            <label className="form-label text-muted small">JEV ID</label>
                                                            <div className="fw-medium">{viewingJev.jev_id}</div>
                                                        </div>
                                                        <div className="col-md-4">
                                                            <label className="form-label text-muted small">Related OBR</label>
                                                            <div className="fw-medium">{viewingJev.obr_id}</div>
                                                        </div>
                                                        <div className="col-md-4">
                                                            <label className="form-label text-muted small">JEV Date</label>
                                                            <div className="fw-medium">
                                                                {viewingJev.jev_date 
                                                                    ? new Date(viewingJev.jev_date).toLocaleDateString() 
                                                                    : '—'}
                                                            </div>
                                                        </div>
                                                        <div className="col-md-4">
                                                            <label className="form-label text-muted small">Payee</label>
                                                            <div className="fw-medium">{viewingJev.payee || '—'}</div>
                                                        </div>
                                                        <div className="col-md-4">
                                                            <label className="form-label text-muted small">Remaining Balance</label>
                                                            <div className="fw-medium">
                                                                {viewingJev.remaining_balance !== null && viewingJev.remaining_balance !== undefined
                                                                    ? `₱${Number(viewingJev.remaining_balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                                                                    : '—'}
                                                            </div>
                                                        </div>
                                                        <div className="col-md-4">
                                                            <label className="form-label text-muted small">Department</label>
                                                            <div className="fw-medium">{viewingJev.dept_name || '—'}</div>
                                                        </div>
                                                        <div className="col-md-4">
                                                            <label className="form-label text-muted small">Fund</label>
                                                            <div className="fw-medium">{viewingJev.fund_name || '—'}</div>
                                                        </div>
                                                        <div className="col-md-4">
                                                            <label className="form-label text-muted small">Created By</label>
                                                            <div className="fw-medium">{viewingJev.created_by || '—'}</div>
                                                        </div>
                                                        <div className="col-md-4">
                                                            <label className="form-label text-muted small">Created At</label>
                                                            <div className="fw-medium">
                                                                {viewingJev.created_at 
                                                                    ? new Date(viewingJev.created_at).toLocaleString() 
                                                                    : '—'}
                                                            </div>
                                                        </div>
                                                        <div className="col-md-4">
                                                            <label className="form-label text-muted small">Status</label>
                                                            <div>
                                                                <span className={`badge ${
                                                                    viewingJev.status === 0 ? 'bg-warning' :
                                                                    viewingJev.status === 3 ? 'bg-success' :
                                                                    viewingJev.status === 4 ? 'bg-primary' :
                                                                    'bg-secondary'
                                                                }`}>
                                                                    {viewingJev.status === 0 ? 'Pending' :
                                                                     viewingJev.status === 3 ? 'Approved' :
                                                                     viewingJev.status === 4 ? 'Paid' :
                                                                     'Unknown'}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <hr />
                                                </div>

                                                {/* Journal Entry Lines */}
                                                <div className="form-section mb-4">
                                                    <h6 className="section-title mb-3">
                                                        <i className="bi bi-list-ul me-2"></i>
                                                        Journal Entry Lines
                                                    </h6>
                                                    <div className="table-responsive">
                                                        <table className="table table-bordered">
                                                            <thead className="table-light">
                                                                <tr>
                                                                    <th>Line</th>
                                                                    <th>Account Code</th>
                                                                    <th>Description</th>
                                                                    <th className="text-end">Debit</th>
                                                                    <th className="text-end">Credit</th>
                                                                    <th className="text-center">Credit Status</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {viewingJev.lineItems && viewingJev.lineItems.length > 0 ? (
                                                                    viewingJev.lineItems.map((item: any, idx: number) => (
                                                                        <tr key={idx}>
                                                                            <td>{item.line_id || idx + 1}</td>
                                                                            <td>{item.account_code || '—'}</td>
                                                                            <td>{item.description || '—'}</td>
                                                                            <td className="text-end">
                                                                                ₱{Number(item.debit || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                                            </td>
                                                                            <td className="text-end">
                                                                                ₱{Number(item.credit || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                                            </td>
                                                                            <td className="text-center">
                                                                                <span className={`badge ${item.credit_status ? 'bg-success' : 'bg-danger'}`}>
                                                                                    {item.credit_status ? 'No Liability' : 'Has Liability'}
                                                                                </span>
                                                                            </td>
                                                                        </tr>
                                                                    ))
                                                                ) : (
                                                                    <tr>
                                                                        <td colSpan={6} className="text-center text-muted">
                                                                            No line items available
                                                                        </td>
                                                                    </tr>
                                                                )}
                                                            </tbody>
                                                            {viewingJev.lineItems && viewingJev.lineItems.length > 0 && (
                                                                <tfoot>
                                                                    <tr className="table-light">
                                                                        <td colSpan={3} className="text-end fw-bold">
                                                                            Totals:
                                                                        </td>
                                                                        <td className="text-end fw-bold">
                                                                            ₱{viewingJev.lineItems.reduce((sum: number, item: any) => sum + (Number(item.debit) || 0), 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                                        </td>
                                                                        <td className="text-end fw-bold">
                                                                            ₱{viewingJev.lineItems.reduce((sum: number, item: any) => sum + (Number(item.credit) || 0), 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                                        </td>
                                                                        <td></td>
                                                                    </tr>
                                                                </tfoot>
                                                            )}
                                                        </table>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="modal-footer">
                                            <button 
                                                className="btn btn-outline-primary" 
                                                onClick={() => setViewingJev(null)}
                                            >
                                                <i className="bi bi-x-circle me-1"></i>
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
