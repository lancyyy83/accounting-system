import React, { useState } from 'react'

interface RejectModalProps {
    title: string
    itemId: string
    onClose: () => void
    onConfirm: (rejectMsg: string) => void
}

const RejectModal: React.FC<RejectModalProps> = ({
    title,
    itemId,
    onClose,
    onConfirm
}) => {
    const [rejectMsg, setRejectMsg] = useState('')
    const [error, setError] = useState(false)

    const handleSubmit = () => {
        if (!rejectMsg.trim()) {
            setError(true)
            return
        }

        onConfirm(rejectMsg)
        setRejectMsg('')
        setError(false)
    }

    return (
        <>
            <div className="asset-modal-backdrop" onClick={onClose}></div>

            <div className="asset-modal">
                <div className="modal-header-modern">
                    <div>
                        <div className="modal-title text-danger">
                            Reject {title}
                        </div>
                        <div className="modal-subtitle text-muted">
                            Please provide a reason for rejection.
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
                    <div className="mb-3">
                        <label className="form-label fw-bold">
                            Reason for Rejection <span className="text-danger">*</span>
                        </label>

                        <textarea
                            className={`form-control ${error ? 'is-invalid' : ''}`}
                            rows={4}
                            placeholder="Explain why this request is being rejected..."
                            value={rejectMsg}
                            onChange={(e) => {
                                setRejectMsg(e.target.value)
                                if (e.target.value.trim()) {
                                    setError(false)
                                }
                            }}
                        />

                        {error && (
                            <div className="invalid-feedback d-block">
                                Rejection reason is required.
                            </div>
                        )}
                    </div>
                </div>

                <div className="asset-modal-footer">
                    <div className="d-flex gap-2 w-100">
                        <button
                            className="btn btn-outline-secondary w-50"
                            onClick={onClose}
                        >
                            Cancel
                        </button>

                        <button
                            className="btn btn-danger w-50"
                            onClick={handleSubmit}
                        >
                            Confirm Rejection
                        </button>
                    </div>
                </div>
            </div>
        </>
    )
}

export default RejectModal
