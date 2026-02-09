import { useState, useEffect } from 'react'

type BudgetItem = {
    id: number
    payee: string
    createdAt: string
    procurementType: string
    amount: number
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

function Content() {
    const [search, setSearch] = useState('')
    const [viewingItem, setViewingItem] = useState<BudgetItem | null>(null)
    const [departments, setDepartments] = useState<Department[]>([])
    const [funds, setFunds] = useState<Fund[]>([])
    const [selectedFundId, setSelectedFundId] = useState('')
    const [selectedDeptId, setSelectedDeptId] = useState('')

    useEffect(() => {
        fetchFunds()
        fetchDepartments()
    }, [])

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

    const [data] = useState<BudgetItem[]>([
        {
            id: 1,
            payee: 'ABC Office Solutions',
            createdAt: '07 Aug, 4:32 pm',
            procurementType: 'Direct Purchase',
            amount: 1000,
        },
        {
            id: 2,
            payee: 'XYZ Maintenance Co.',
            createdAt: '07 Aug, 4:32 pm',
            procurementType: 'Bidding',
            amount: 500,
        },
        {
            id: 3,
            payee: 'General Supplies Inc.',
            createdAt: '07 Aug, 4:32 pm',
            procurementType: 'Shopping',
            amount: 700,
        },
        {
            id: 4,
            payee: 'Prime Office Depot',
            createdAt: '07 Aug, 4:32 pm',
            procurementType: 'Direct Purchase',
            amount: 1100,
        },
        {
            id: 5,
            payee: 'Stationery World',
            createdAt: '07 Aug, 4:32 pm',
            procurementType: 'Shopping',
            amount: 1200,
        },
        {
            id: 6,
            payee: 'PrintMaster Services',
            createdAt: '07 Aug, 4:32 pm',
            procurementType: 'Negotiated',
            amount: 950,
        },
        {
            id: 7,
            payee: 'CleanPro Supplies',
            createdAt: '07 Aug, 4:32 pm',
            procurementType: 'Direct Purchase',
            amount: 650,
        },
    ])

    const filteredData = data.filter((item) => {
        const matchesSearch =
            item.payee.toLowerCase().includes(search.toLowerCase()) ||
            item.procurementType.toLowerCase().includes(search.toLowerCase())

        return matchesSearch
    })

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
                                ₱ 35,000 / ₱ 100,000
                            </div>
                            <div
                                className="progress mt-1"
                                style={{ width: '220px', height: '6px' }}
                            >
                                <div
                                    className="progress-bar bg-success"
                                    style={{ width: '35%' }}
                                />
                            </div>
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
                                    {filteredData.map((item) => (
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
                                                        setViewingItem(item)
                                                    }
                                                >
                                                    <i className="bi bi-eye me-1"></i>
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    ))}

                                    {filteredData.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={7}
                                                className="text-center text-muted py-4"
                                            >
                                                No Expenses Found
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

                                        <div className="modal-body">
                                            <div className="mb-3">
                                                <label className="form-label">
                                                    Payee
                                                </label>
                                                <input
                                                    className="form-control"
                                                    value={viewingItem.payee}
                                                    readOnly
                                                />
                                            </div>

                                            <div className="mb-3">
                                                <label className="form-label">
                                                    Procurement Type
                                                </label>
                                                <input
                                                    className="form-control"
                                                    value={viewingItem.procurementType}
                                                    readOnly
                                                />
                                            </div>

                                            <div className="mb-3">
                                                <label className="form-label">
                                                    Amount
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    value={`₱ ${viewingItem.amount.toLocaleString()}`}
                                                    readOnly
                                                />
                                            </div>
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
