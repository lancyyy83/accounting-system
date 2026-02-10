import React from 'react'
import type { DataItem } from './types'

interface EditEntryModalProps {
    editingItem: DataItem
    setEditingItem: (item: DataItem | null) => void
    handleAmountChange: (val: string) => void
    handleAmountBlur: () => void
    activeTab: 'pending' | 'final'
    setPendingData: React.Dispatch<React.SetStateAction<DataItem[]>>
    setFinalApprovalData: React.Dispatch<React.SetStateAction<DataItem[]>>
}

const EditEntryModal: React.FC<EditEntryModalProps> = ({ editingItem, setEditingItem, handleAmountChange, handleAmountBlur, activeTab, setPendingData, setFinalApprovalData }) => {
    return (
        <>
            <div className="modal fade show d-block" tabIndex={-1}>
                <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '380px' }}>
                    <div className="modal-content rounded-4 border-0 shadow">
                        <div className="modal-header">
                            <h5 className="modal-title">Edit Entry</h5>
                            <button className="btn-close" onClick={() => setEditingItem(null)} />
                        </div>

                        <div className="modal-body">
                            <div className="mb-3">
                                <label className="form-label">Reference</label>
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
                                <label className="form-label">Date</label>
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
                                <label className="form-label">Code</label>
                                <input
                                    className="form-control"
                                    value={editingItem.uacsCode}
                                    onChange={(e) =>
                                        setEditingItem({
                                            ...editingItem,
                                            uacsCode: e.target.value,
                                        })
                                    }
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Description</label>
                                <input
                                    className="form-control"
                                    value={editingItem.description}
                                    onChange={(e) =>
                                        setEditingItem({
                                            ...editingItem,
                                            description: e.target.value,
                                        })
                                    }
                                />
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Amount</label>
                                <input type="text" className="form-control" value={editingItem.amount} onChange={(e) => handleAmountChange(e.target.value)} onBlur={handleAmountBlur} placeholder="₱0.00" />
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button className="btn btn-light" onClick={() => setEditingItem(null)}>
                                Cancel
                            </button>
                            <button
                                className="btn btn-primary"
                                onClick={() => {
                                    if (activeTab === 'pending') {
                                        setPendingData((prev) => prev.map((item) => (item.id === editingItem.id ? editingItem : item)))
                                    } else {
                                        setFinalApprovalData((prev) => prev.map((item) => (item.id === editingItem.id ? editingItem : item)))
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
    )
}

export default EditEntryModal
