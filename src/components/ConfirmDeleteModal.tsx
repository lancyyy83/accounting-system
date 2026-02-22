import React from 'react'

interface ConfirmDeleteModalProps {
    title: string
    message: string
    onCancel: () => void
    onConfirm: () => void
}

const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
    title,
    message,
    onCancel,
    onConfirm,
}) => {
    return (
        <>
            <div
                className="asset-modal-backdrop"
                onClick={onCancel}
            />

            <div className="asset-modal">
                <div className="modal-header-modern">
                    <div>
                        <div className="modal-title text-danger">
                            {title}
                        </div>
                        <div className="modal-subtitle text-muted">
                            Confirmation Required
                        </div>
                    </div>

                    <button
                        className="btn-close-modern"
                        onClick={onCancel}
                    >
                        ✕
                    </button>
                </div>

                <div className="asset-modal-body">
                    <p className="mb-0 text-muted">
                        {message}
                    </p>
                </div>

                <div className="asset-modal-footer d-flex gap-2">
                    <button
                        className="btn btn-outline-secondary w-100"
                        onClick={onCancel}
                    >
                        Cancel
                    </button>

                    <button
                        className="btn btn-danger w-100"
                        onClick={onConfirm}
                    >
                        <i className="bi bi-trash me-2"></i>
                        Delete
                    </button>
                </div>
            </div>
        </>
    )
}

export default ConfirmDeleteModal