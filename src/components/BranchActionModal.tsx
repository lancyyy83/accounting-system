import React from 'react'

interface BranchActionModalProps {
    branchName: string
    onClose: () => void
    onEdit: () => void
    onDelete: () => void
}

const BranchActionModal: React.FC<BranchActionModalProps> = ({
    branchName,
    onClose,
    onEdit,
    onDelete,
}) => {
    return (
        <>
            {/* BACKDROP */}
            <div
                className="asset-modal-backdrop"
                onClick={onClose}
            />

            {/* MODAL */}
            <div className="asset-modal">
                <div className="modal-header-modern">
                    <div>
                        <div className="modal-title">
                            Branch Actions
                        </div>
                        <div className="modal-subtitle text-muted">
                            {branchName}
                        </div>
                    </div>

                    <button
                        className="btn-close-modern"
                        onClick={onClose}
                    >
                        ✕
                    </button>
                </div>

                <div className="asset-modal-body">
                    <div className="d-grid gap-2">
                        <button
                            className="btn btn-outline-primary"
                            onClick={onEdit}
                        >
                            <i className="bi bi-pencil me-2"></i>
                            Edit Branch
                        </button>

                        <button
                            className="btn btn-outline-danger"
                            onClick={onDelete}
                        >
                            <i className="bi bi-trash me-2"></i>
                            Delete Branch
                        </button>
                    </div>
                </div>

                <div className="asset-modal-footer">
                    <button
                        className="btn btn-outline-secondary w-100"
                        onClick={onClose}
                    >
                        Close
                    </button>
                </div>
            </div>
        </>
    )
}

export default BranchActionModal