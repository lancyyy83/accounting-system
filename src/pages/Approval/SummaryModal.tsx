import React from 'react'
import type { DataItem } from './types'

interface SummaryModalProps {
    setShowSummary: (val: boolean) => void
    activeTab: 'pending' | 'final'
    selectedItems: DataItem[]
    handleRemoveFromSelection: (id: string | number) => void
    calculateTotal: (items: DataItem[]) => string
    handleSaveChanges: () => void
    canSubmit: boolean
}

const SummaryModal: React.FC<SummaryModalProps> = ({ setShowSummary, activeTab, selectedItems, handleRemoveFromSelection, calculateTotal, handleSaveChanges, canSubmit }) => {
    return (
        <>
            <div className="modal fade show d-block" tabIndex={-1}>
                <div className="modal-dialog modal-dialog-centered summary-modal">
                    <div className="modal-content rounded-4 border-0 shadow">
                        <div className="modal-header">
                            <h5 className="modal-title">
                                Selected Items Summary
                                <span className="badge badge-tab ms-2 rounded-pill">{activeTab === 'pending' ? 'Pending' : 'Final Approval'}</span>
                            </h5>
                            <button className="btn-close" onClick={() => setShowSummary(false)} />
                        </div>

                        <div className="modal-body">
                            <div className="table-responsive summary-table-container">
                                <table className="table table-sm align-middle mb-0">
                                    <thead className="table-light sticky-top">
                                        <tr>
                                            <th>Reference</th>
                                            <th>Date</th>
                                            <th>Description</th>
                                            <th className="text-end">Amount</th>
                                            <th className="text-center">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {selectedItems.map((item) => (
                                            <tr key={item.id}>
                                                <td className="fw-medium">{item.jevNo}</td>
                                                <td className="text-muted">{item.date}</td>
                                                <td>{item.description}</td>
                                                <td className="text-end fw-semibold">{item.amount}</td>
                                                <td className="text-center">
                                                    <button className="btn btn-sm remove-btn" onClick={() => handleRemoveFromSelection(item.id)}>
                                                        <i className="bi bi-x-lg"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="summary-totals">
                                <div className="d-flex justify-content-between align-items-center">
                                    <div>
                                        <span className="text-muted">Total Items:</span>
                                        <span className="fw-semibold ms-2">{selectedItems.length}</span>
                                    </div>
                                    <div>
                                        <span className="text-muted">Total Amount:</span>
                                        <span className="total-amount ms-2">{calculateTotal(selectedItems)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button className="btn btn-light" onClick={() => setShowSummary(false)}>
                                Cancel
                            </button>
                            <button className="btn btn-primary" onClick={handleSaveChanges} disabled={selectedItems.length === 0 || !canSubmit}>
                                <i className="bi bi-check-circle me-1"></i>
                                {activeTab === 'pending' ? 'Move to Final Approval' : 'Approve'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <div className="modal-backdrop fade show"></div>
        </>
    )
}

export default SummaryModal
