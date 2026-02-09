import { useState, useEffect, useRef } from 'react'

interface DataItem {
    id: number
    jevNo: string
    date: string
    uacsCode: string
    description: string
    amount: string
    status?: 'pending' | 'final'
}

function Content() {
    const [activeTab, setActiveTab] = useState<'pending' | 'final'>('pending')
    const [selectedRows, setSelectedRows] = useState<number[]>([])
    const [editingItem, setEditingItem] = useState<DataItem | null>(null)
    const [search, setSearch] = useState('')
    const [showFilter, setShowFilter] = useState(false)
    const [startDate, setStartDate] = useState('')
    const [endDate, setEndDate] = useState('')
    const [showSummary, setShowSummary] = useState(false)
    const [showSuccess, setShowSuccess] = useState(false)
    const filterRef = useRef<HTMLDivElement>(null)

    const [pendingData, setPendingData] = useState<DataItem[]>([])
    const [finalApprovalData, setFinalApprovalData] = useState<DataItem[]>([])

    useEffect(() => {
        fetchObligations()
    }, [])

    const fetchObligations = async () => {
        try {
            const response = await fetch('http://localhost:3001/api/obligations')
            const data = await response.json()

            const formatted: DataItem[] = data.map((item: any) => {
                let uiStatus: 'pending' | 'final' | null = null

                if (item.status === 0 || item.status === 'pending') uiStatus = 'pending'
                if (item.status === 2 || item.status === 'final') uiStatus = 'final'

                return {
                    id: item.id,

                    jevNo:
                        item.obrId ||
                        item.obrNo ||
                        item.referenceNo ||
                        item.obligationNo ||
                        `OBR-${String(item.id).padStart(4, '0')}`,

                    date:
                        item.date ||
                        item.created_at?.split('T')[0] ||
                        '',

                    uacsCode:
                        item.uacs ||
                        item.uacsCode ||
                        item.lineItems?.[0]?.uacs ||
                        item.lineItems?.[0]?.uacsCode ||
                        '—',

                    description:
                        item.purpose ||
                        item.description ||
                        '—',

                    amount: `₱${Number(
                        item.amount ||
                        item.totalAmount ||
                        0
                    ).toLocaleString('en-PH', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                    })}`,

                    status: uiStatus || undefined,
                }
            })

            setPendingData(formatted.filter(i => i.status === 'pending'))
            setFinalApprovalData(formatted.filter(i => i.status === 'final'))
        } catch (err) {
            console.error('Failed to fetch obligations', err)
        }
    }

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
                setShowFilter(false)
            }
        }
        if (showFilter) document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [showFilter])

    const baseData = activeTab === 'pending' ? pendingData : finalApprovalData

    const currentData = baseData.filter((item) => {
        const matchesSearch =
            (item.jevNo ?? '').toLowerCase().includes(search.toLowerCase()) ||
            (item.description ?? '').toLowerCase().includes(search.toLowerCase()) ||
            (item.uacsCode ?? '').toLowerCase().includes(search.toLowerCase())

        const itemDate = item.date ? new Date(item.date) : null
        const matchesStartDate = !startDate || (itemDate && itemDate >= new Date(startDate))
        const matchesEndDate = !endDate || (itemDate && itemDate <= new Date(endDate))

        return matchesSearch && matchesStartDate && matchesEndDate
    })

    const handleRowSelect = (id: number) => {
        setSelectedRows(prev =>
            prev.includes(id) ? prev.filter(rowId => rowId !== id) : [...prev, id]
        )
    }

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSelectedRows(e.target.checked ? currentData.map(item => item.id) : [])
    }

    const handleViewSelected = () => setShowSummary(true)

    const getSelectedItems = (): DataItem[] =>
        baseData.filter(item => selectedRows.includes(item.id))

    const calculateTotal = (items: DataItem[]): string => {
        const total = items.reduce((sum, item) => {
            const amount = parseFloat(item.amount.replace(/[₱,]/g, '')) || 0
            return sum + amount
        }, 0)

        return `₱${total.toLocaleString('en-PH', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`
    }

    const handleSaveChanges = async () => {
        try {
            const isMovingToFinal = activeTab === 'pending'

            await Promise.all(
                selectedRows.map(id =>
                    fetch(
                        isMovingToFinal
                            ? `http://localhost:3001/api/obligations/${id}/move-final`
                            : `http://localhost:3001/api/obligations/${id}/approve`,
                        { method: 'PUT' }
                    )
                )
            )

            setShowSummary(false)

            await fetchObligations()

            if (isMovingToFinal) {
                setActiveTab('final')
            }

            setShowSuccess(true)

            setTimeout(() => {
                setShowSuccess(false)
                setSelectedRows([])
            }, 2500)

        } catch (err) {
            console.error('Approval failed', err)
        }
    }


    const handleRemoveFromSelection = (id: number) =>
        setSelectedRows(prev => prev.filter(rowId => rowId !== id))

    const handleEdit = (id: number) => {
        const allData = [...pendingData, ...finalApprovalData]
        const item = allData.find(data => data.id === id)
        if (item) setEditingItem({ ...item })
    }

    const handleAmountChange = (value: string) => {
        if (!editingItem) return
        setEditingItem({ ...editingItem, amount: value })
    }

    const handleAmountBlur = () => {
        if (!editingItem) return
        const numeric = parseFloat(editingItem.amount.replace(/[₱,]/g, '')) || 0
        setEditingItem({
            ...editingItem,
            amount: `₱${numeric.toLocaleString('en-PH', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            })}`,
        })
    }

    return (
        <div className="approval-surface p-4">
            <div className="approval-queue shadow-main p-4">
                <div className="d-flex justify-content-between align-items-start mb-4">
                    <div>
                        <h5 className="mb-0 fw-bold">Approval Queue</h5>
                        <small className="text-muted">
                            Review and approve pending transactions
                        </small>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                        {selectedRows.length > 0 && (
                            <button
                                className="btn btn-primary "
                                onClick={handleViewSelected}
                            >
                                <i className="bi bi-eye me-1"></i>
                                View Selected ({selectedRows.length})
                            </button>
                        )}
                    </div>
                </div>

                <div className="d-flex justify-content-between align-items-center mb-3">
                    <div
                        className="position-relative"
                        style={{ width: '280px' }}
                    >
                        <input
                            type="text"
                            className="form-control ps-5 rounded-pill"
                            placeholder="Search transactions..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                        <div className="tab-buttons">
                            <button
                                className={`tab-btn ${activeTab === 'pending' ? 'active' : ''}`}
                                onClick={() => {
                                    setActiveTab('pending')
                                    setSelectedRows([])
                                }}
                            >
                                Pending
                            </button>
                            <button
                                className={`tab-btn ${activeTab === 'final' ? 'active' : ''}`}
                                onClick={() => {
                                    setActiveTab('final')
                                    setSelectedRows([])
                                }}
                            >
                                Final Approval
                            </button>
                        </div>

                        <div className="position-relative" ref={filterRef}>
                            <button
                                className="btn btn-light rounded-pill"
                                onClick={() => setShowFilter((prev) => !prev)}
                            >
                                <i className="bi bi-funnel me-1"></i>
                                Filter
                            </button>

                            {showFilter && (
                                <div
                                    className="position-absolute end-0 mt-2 p-3 bg-white rounded-4 shadow"
                                    style={{ width: '260px', zIndex: 10 }}
                                >
                                    <div className="fw-semibold mb-2">
                                        Date Range
                                    </div>

                                    <div className="mb-2">
                                        <label className="form-label small text-muted">
                                            From
                                        </label>
                                        <input
                                            type="date"
                                            className="form-control form-control-sm"
                                            value={startDate}
                                            onChange={(e) =>
                                                setStartDate(e.target.value)
                                            }
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label small text-muted">
                                            To
                                        </label>
                                        <input
                                            type="date"
                                            className="form-control form-control-sm"
                                            value={endDate}
                                            onChange={(e) =>
                                                setEndDate(e.target.value)
                                            }
                                        />
                                    </div>

                                    <div className="d-flex justify-content-between">
                                        <button
                                            className="btn btn-sm btn-light"
                                            onClick={() => {
                                                setStartDate('')
                                                setEndDate('')
                                            }}
                                        >
                                            Clear
                                        </button>

                                        <button
                                            className="btn btn-sm btn-primary"
                                            onClick={() => setShowFilter(false)}
                                        >
                                            Apply
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="rounded-4 overflow-hidden">
                    <div className="table-responsive">
                        <table className="table align-middle mb-0">
                            <thead className="table-header-green">
                                <tr>
                                    <th>
                                        <input
                                            type="checkbox"
                                            className="form-check-input"
                                            onChange={handleSelectAll}
                                            checked={
                                                selectedRows.length ===
                                                currentData.length &&
                                                currentData.length > 0
                                            }
                                        />
                                    </th>
                                    <th>Transaction ID</th>
                                    <th>Type</th>
                                    <th>Description</th>
                                    <th>Date</th>
                                    <th className="text-end">Amount</th>
                                    <th className="text-center">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {currentData.map((item) => (
                                    <tr key={item.id}>
                                        <td>
                                            <input
                                                type="checkbox"
                                                className="form-check-input"
                                                checked={selectedRows.includes(
                                                    item.id,
                                                )}
                                                onChange={() =>
                                                    handleRowSelect(item.id)
                                                }
                                            />
                                        </td>
                                        <td className="fw-semibold">
                                            {item.jevNo}
                                        </td>

                                        <td>
                                            <span className="type-badge">OBR</span>
                                        </td>

                                        <td className="fw-medium">
                                            {item.description}
                                        </td>

                                        <td className="text-muted">
                                            {item.date}
                                        </td>

                                        <td className="text-end fw-semibold">
                                            {item.amount}
                                        </td>
                                        <td className="text-center">
                                            <button
                                                className="btn btn-sm edit-btn"
                                                onClick={() =>
                                                    handleEdit(item.id)
                                                }
                                            >
                                                <i className="bi bi-pencil-square"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))}

                                {currentData.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="text-center text-muted py-4"
                                        >
                                            No Items Found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {editingItem && (
                    <>
                        <div className="modal fade show d-block" tabIndex={-1}>
                            <div
                                className="modal-dialog modal-dialog-centered"
                                style={{ maxWidth: '380px' }}
                            >
                                <div className="modal-content rounded-4 border-0 shadow">
                                    <div className="modal-header">
                                        <h5 className="modal-title">
                                            Edit Entry
                                        </h5>
                                        <button
                                            className="btn-close"
                                            onClick={() => setEditingItem(null)}
                                        />
                                    </div>

                                    <div className="modal-body">
                                        <div className="mb-3">
                                            <label className="form-label">
                                                Reference
                                            </label>
                                            <input
                                                className="form-control"
                                                value={editingItem.jevNo}
                                                onChange={(e) =>
                                                    setEditingItem({
                                                        ...editingItem,
                                                        jevNo: e.target.value,
                                                    })
                                                }
                                            />
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label">
                                                Date
                                            </label>
                                            <input
                                                type="date"
                                                className="form-control"
                                                value={editingItem.date}
                                                onChange={(e) =>
                                                    setEditingItem({
                                                        ...editingItem,
                                                        date: e.target.value,
                                                    })
                                                }
                                            />
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label">
                                                Code
                                            </label>
                                            <input
                                                className="form-control"
                                                value={editingItem.uacsCode}
                                                onChange={(e) =>
                                                    setEditingItem({
                                                        ...editingItem,
                                                        uacsCode:
                                                            e.target.value,
                                                    })
                                                }
                                            />
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label">
                                                Description
                                            </label>
                                            <input
                                                className="form-control"
                                                value={editingItem.description}
                                                onChange={(e) =>
                                                    setEditingItem({
                                                        ...editingItem,
                                                        description:
                                                            e.target.value,
                                                    })
                                                }
                                            />
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label">
                                                Amount
                                            </label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={editingItem.amount}
                                                onChange={(e) =>
                                                    handleAmountChange(
                                                        e.target.value,
                                                    )
                                                }
                                                onBlur={handleAmountBlur}
                                                placeholder="₱0.00"
                                            />
                                        </div>
                                    </div>

                                    <div className="modal-footer">
                                        <button
                                            className="btn btn-light"
                                            onClick={() => setEditingItem(null)}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            className="btn btn-primary"
                                            onClick={() => {
                                                if (activeTab === 'pending') {
                                                    setPendingData((prev) =>
                                                        prev.map((item) =>
                                                            item.id ===
                                                                editingItem.id
                                                                ? editingItem
                                                                : item,
                                                        ),
                                                    )
                                                } else {
                                                    setFinalApprovalData(
                                                        (prev) =>
                                                            prev.map((item) =>
                                                                item.id ===
                                                                    editingItem.id
                                                                    ? editingItem
                                                                    : item,
                                                            ),
                                                    )
                                                }
                                                setEditingItem(null)
                                            }}
                                        >
                                            Save Changes
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="modal-backdrop fade show"></div>
                    </>
                )}

                {showSummary && (
                    <>
                        <div className="modal fade show d-block" tabIndex={-1}>
                            <div className="modal-dialog modal-dialog-centered summary-modal">
                                <div className="modal-content rounded-4 border-0 shadow">
                                    <div className="modal-header">
                                        <h5 className="modal-title">
                                            Selected Items Summary
                                            <span className="badge badge-tab ms-2 rounded-pill">
                                                {activeTab === 'pending'
                                                    ? 'Pending'
                                                    : 'Final Approval'}
                                            </span>
                                        </h5>
                                        <button
                                            className="btn-close"
                                            onClick={() =>
                                                setShowSummary(false)
                                            }
                                        />
                                    </div>

                                    <div className="modal-body">
                                        <div className="table-responsive summary-table-container">
                                            <table className="table table-sm align-middle mb-0">
                                                <thead className="table-light sticky-top">
                                                    <tr>
                                                        <th>Reference</th>
                                                        <th>Date</th>
                                                        <th>Description</th>
                                                        <th className="text-end">
                                                            Amount
                                                        </th>
                                                        <th className="text-center">
                                                            Action
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {getSelectedItems().map(
                                                        (item) => (
                                                            <tr key={item.id}>
                                                                <td className="fw-medium">
                                                                    {item.jevNo}
                                                                </td>
                                                                <td className="text-muted">
                                                                    {item.date}
                                                                </td>
                                                                <td>
                                                                    {
                                                                        item.description
                                                                    }
                                                                </td>
                                                                <td className="text-end fw-semibold">
                                                                    {
                                                                        item.amount
                                                                    }
                                                                </td>
                                                                <td className="text-center">
                                                                    <button
                                                                        className="btn btn-sm remove-btn"
                                                                        onClick={() =>
                                                                            handleRemoveFromSelection(
                                                                                item.id,
                                                                            )
                                                                        }
                                                                    >
                                                                        <i className="bi bi-x-lg"></i>
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ),
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>

                                        <div className="summary-totals">
                                            <div className="d-flex justify-content-between align-items-center">
                                                <div>
                                                    <span className="text-muted">
                                                        Total Items:
                                                    </span>
                                                    <span className="fw-semibold ms-2">
                                                        {
                                                            getSelectedItems()
                                                                .length
                                                        }
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="text-muted">
                                                        Total Amount:
                                                    </span>
                                                    <span className="total-amount ms-2">
                                                        {calculateTotal(
                                                            getSelectedItems(),
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="modal-footer">
                                        <button
                                            className="btn btn-light"
                                            onClick={() =>
                                                setShowSummary(false)
                                            }
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            className="btn btn-primary"
                                            onClick={handleSaveChanges}
                                            disabled={
                                                getSelectedItems().length === 0
                                            }
                                        >
                                            <i className="bi bi-check-circle me-1"></i>
                                            {activeTab === 'pending'
                                                ? 'Move to Final Approval'
                                                : 'Approve'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="modal-backdrop fade show"></div>
                    </>
                )}

                {showSuccess && (
                    <>
                        <div className="modal fade show d-block" tabIndex={-1}>
                            <div className="modal-dialog modal-dialog-centered success-modal">
                                <div className="modal-content rounded-4 border-0 shadow text-center">
                                    <div className="modal-body py-5">
                                        <div className="success-icon-wrapper mb-3">
                                            <i className="bi bi-check-lg"></i>
                                        </div>
                                        <h5 className="fw-bold mb-2">
                                            Success!
                                        </h5>
                                        <p className="text-muted mb-0">
                                            {activeTab === 'pending'
                                                ? 'Items have been successfully moved to Final Approval.'
                                                : 'Items have been approved successfully.'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="modal-backdrop fade show"></div>
                    </>
                )}
            </div>
        </div>
    )
}

export default Content
