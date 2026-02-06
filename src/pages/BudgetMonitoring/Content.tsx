import { useState, useRef, useEffect } from 'react'

type BudgetItem = {
    id: number
    ref: string
    date: string
    code: string
    description: string
    amount: number
}

function Content() {
    const [search, setSearch] = useState('')
    const [startDate, setStartDate] = useState('')
    const [endDate, setEndDate] = useState('')
    const [showFilter, setShowFilter] = useState(false)
    const [editingItem, setEditingItem] = useState<BudgetItem | null>(null)

    const filterRef = useRef<HTMLDivElement | null>(null)

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (
                showFilter &&
                filterRef.current &&
                !filterRef.current.contains(event.target as Node)
            ) {
                setShowFilter(false)
            }
        }

        document.addEventListener('mousedown', handleClickOutside)

        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [showFilter])

    const [data, setData] = useState<BudgetItem[]>([
        {
            id: 1,
            ref: 'ALLT-000001',
            date: '07 Aug, 4:32 pm',
            code: '5-02-03',
            description: 'Office Supplies',
            amount: 1000,
        },
        {
            id: 2,
            ref: 'ALLT-000002',
            date: '07 Aug, 4:32 pm',
            code: '5-02-04',
            description: 'Maintenance Supplies',
            amount: 500,
        },
        {
            id: 3,
            ref: 'ALLT-000003',
            date: '07 Aug, 4:32 pm',
            code: '5-02-05',
            description: 'General Items',
            amount: 700,
        },
        {
            id: 4,
            ref: 'ALLT-000004',
            date: '07 Aug, 4:32 pm',
            code: '5-02-06',
            description: 'Office Supplies',
            amount: 1100,
        },
        {
            id: 5,
            ref: 'ALLT-000005',
            date: '07 Aug, 4:32 pm',
            code: '5-02-07',
            description: 'Stationery Items',
            amount: 1200,
        },
        {
            id: 6,
            ref: 'ALLT-000006',
            date: '07 Aug, 4:32 pm',
            code: '5-02-08',
            description: 'Printing Supplies',
            amount: 950,
        },
        {
            id: 7,
            ref: 'ALLT-000007',
            date: '07 Aug, 4:32 pm',
            code: '5-02-09',
            description: 'Cleaning Materials',
            amount: 650,
        },
    ])

    const parseItemDate = (dateStr: string) => {
        return new Date(`${dateStr} 2025`)
    }

    const filteredData = data.filter((item) => {
        const matchesSearch =
            item.ref.toLowerCase().includes(search.toLowerCase()) ||
            item.description.toLowerCase().includes(search.toLowerCase())

        const itemDate = parseItemDate(item.date)

        const matchesStartDate = !startDate || itemDate >= new Date(startDate)
        const matchesEndDate = !endDate || itemDate <= new Date(endDate)

        return matchesSearch && matchesStartDate && matchesEndDate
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

                    <div className="d-flex justify-content-between align-items-center mb-3">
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

                    <div className="rounded-4">
                        <div className="table-responsive">
                            <table className="table align-middle mb-0">
                                <thead className="table-header-green">
                                    <tr>
                                        <th></th>
                                        <th>Reference</th>
                                        <th>Date</th>
                                        <th>Code</th>
                                        <th>Description</th>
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
                                                {item.ref}
                                            </td>
                                            <td className="text-muted">
                                                {item.date}
                                            </td>
                                            <td className="text-muted">
                                                {item.code}
                                            </td>
                                            <td>{item.description}</td>
                                            <td className="text-end fw-semibold">
                                                ₱ {item.amount.toLocaleString()}
                                            </td>
                                            <td className="text-center">
                                                <button
                                                    className="btn btn-sm edit-btn"
                                                    onClick={() =>
                                                        setEditingItem(item)
                                                    }
                                                >
                                                    <i className="bi bi-pencil-square"></i>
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

                    {editingItem && (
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
                                                Edit Expense
                                            </h5>
                                            <button
                                                className="btn-close"
                                                onClick={() =>
                                                    setEditingItem(null)
                                                }
                                            />
                                        </div>

                                        <div className="modal-body">
                                            <div className="mb-3">
                                                <label className="form-label">
                                                    Description
                                                </label>
                                                <input
                                                    className="form-control"
                                                    value={
                                                        editingItem.description
                                                    }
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
                                                    inputMode="numeric"
                                                    className="form-control"
                                                    value={editingItem.amount}
                                                    onChange={(e) =>
                                                        setEditingItem({
                                                            ...editingItem,
                                                            amount: Number(
                                                                e.target.value.replace(
                                                                    /\D/g,
                                                                    '',
                                                                ),
                                                            ),
                                                        })
                                                    }
                                                />
                                            </div>
                                        </div>

                                        <div className="modal-footer">
                                            <button
                                                className="btn btn-outline-primary"
                                                onClick={() =>
                                                    setEditingItem(null)
                                                }
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                className="btn btn-primary"
                                                onClick={() => {
                                                    setData((prev) =>
                                                        prev.map((item) =>
                                                            item.id ===
                                                            editingItem.id
                                                                ? editingItem
                                                                : item,
                                                        ),
                                                    )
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
                </div>
            </div>
        </div>
    )
}

export default Content
