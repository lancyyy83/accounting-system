import React from 'react'
import type { DataItem } from './types'

interface ApprovalTableProps {
    currentData: DataItem[]
    handleViewObligation: (id: string | number) => void
    selectedRows: (string | number)[]
    handleRowSelect: (id: string | number) => void
    handleSelectAll: (e: React.ChangeEvent<HTMLInputElement>) => void
    showSummaryButton?: boolean
    handleViewSelected?: () => void
    canSelect: boolean
    canProcessSelection: boolean
}

const ApprovalTable: React.FC<ApprovalTableProps> = ({ currentData, handleViewObligation, selectedRows, handleRowSelect, handleSelectAll, showSummaryButton, handleViewSelected, canSelect, canProcessSelection }) => {
    return (
        <div className="rounded-4 overflow-hidden">
            <div className="table-responsive">
                <table className="table align-middle mb-0">
                    <thead className="table-header-green">
                        <tr>
                            <th style={{ width: '40px' }}>
                                <div className="form-check">
                                    <input className="form-check-input" type="checkbox" onChange={handleSelectAll} checked={currentData.length > 0 && selectedRows.length === currentData.length} disabled={!canSelect} />
                                </div>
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
                                    <div className="form-check">
                                        <input className="form-check-input" type="checkbox" checked={selectedRows.includes(item.id)} onChange={() => handleRowSelect(item.id)} disabled={!canSelect} />
                                    </div>
                                </td>
                                <td className="fw-semibold">{item.jevNo}</td>

                                <td>
                                    <span className={`type-badge ${item.type.toLowerCase()}-badge`}>{item.type}</span>
                                </td>

                                <td className="fw-medium text-truncate" style={{ maxWidth: '250px' }}>
                                    {item.description}
                                </td>

                                <td className="text-muted">{item.date}</td>

                                <td className="text-end fw-semibold">{item.amount}</td>
                                <td className="text-center">
                                    <button className="btn btn-sm edit-btn px-3" onClick={() => handleViewObligation(item.id)}>
                                        <i className="bi bi-eye me-1"></i>
                                        View
                                    </button>
                                </td>
                            </tr>
                        ))}

                        {currentData.length === 0 && (
                            <tr>
                                <td colSpan={7} className="text-center text-muted py-4">
                                    No Items Found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {selectedRows.length > 0 && showSummaryButton && canProcessSelection && (
                <div className="approval-actions-bar p-3 d-flex justify-content-between align-items-center animate__animated animate__fadeInUp">
                    <div className="d-flex align-items-center gap-3">
                        <span className="selected-count">
                            <i className="bi bi-check2-circle me-2"></i>
                            {selectedRows.length} items selected
                        </span>
                    </div>
                    <button className="btn btn-primary d-flex align-items-center gap-2 px-4 py-2 rounded-pill shadow-sm" onClick={handleViewSelected}>
                        Process Selection
                        <i className="bi bi-arrow-right"></i>
                    </button>
                </div>
            )}
        </div>
    )
}

export default ApprovalTable
