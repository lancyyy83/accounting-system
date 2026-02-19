interface SuccessModalProps {
    isOpen: boolean
    onClose: () => void
    title: string
    message: string
}

function SuccessModal({ isOpen, onClose, title, message }: SuccessModalProps) {
    if (!isOpen) return null

    return (
        <>
            <div className="asset-modal-backdrop" onClick={onClose}></div>

            <div className="asset-modal">
                <div className="modal-header-modern">
                    <div>
                        <div className="modal-title text-success">{title}</div>
                        <div className="modal-subtitle text-muted">
                            Operation completed successfully.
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
                    <div className="success-message-box">
                        <i className="bi bi-check-circle-fill text-success"></i>
                        {message}
                    </div>
                </div>

                <div className="asset-modal-footer">
                    <button
                        className="btn-primary-green w-100"
                        onClick={onClose}
                    >
                        Close
                    </button>
                </div>
            </div>
        </>
    )
}

export default SuccessModal
