import type { BudgetItem } from './types'

interface ExpenseTableProps {
    loading: boolean
    data: BudgetItem[]
    selectedStatus: string
    selectedFundId: string
    selectedDeptId: string
    checkedItems: Set<string>
    handleCheckAll: () => void
    handleCheckboxChange: (itemId: string) => void
    handleViewDetails: (item: BudgetItem) => void
}

function ExpenseTable({
    loading,
    data,
    selectedStatus,
    selectedFundId,
    selectedDeptId,
    checkedItems,
    handleCheckAll,
    handleCheckboxChange,
    handleViewDetails
}: ExpenseTableProps) {
    const showLiabilityColumn = selectedStatus === '3' || selectedStatus === '4'
    const baseColSpan = selectedStatus === '0' ? 8 : 7
    const colSpan = showLiabilityColumn ? baseColSpan + 1 : baseColSpan

    return (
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
                            {showLiabilityColumn && <th className="text-center">Liability</th>}
                            <th className="text-center">Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td
                                    colSpan={colSpan}
                                    className="text-center text-muted py-4"
                                >
                                    Loading...
                                </td>
                            </tr>
                        ) : data.length > 0 ? (
                            data.map((item) => (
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
                                    <td className="fw-medium">{item.id}</td>
                                    <td className="text-muted">{item.payee}</td>
                                    <td className="text-muted">{item.createdAt}</td>
                                    <td>{item.procurementType}</td>
                                    <td className="text-end fw-semibold">
                                        ₱ {item.amount.toLocaleString()}
                                    </td>
                                    <td className="text-end fw-semibold">
                                        ₱ {item.remainingBalance.toLocaleString()}
                                    </td>
                                    {showLiabilityColumn && (
                                        <td className="text-center">
                                            {item.hasLiability ? 'With Liability' : 'No Liability'}
                                        </td>
                                    )}
                                    <td className="text-center">
                                        <button
                                            className="btn btn-sm edit-btn px-3"
                                            onClick={() => handleViewDetails(item)}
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
                                    colSpan={colSpan}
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
    )
}

export default ExpenseTable
