interface FailedModalProps {
    isOpen: boolean
    onClose: () => void
    title: string
    message: string
}

function FailedModal({ isOpen, onClose, title, message }: FailedModalProps) {
    if (!isOpen) return null

    return (
        <>
            <div className="asset-modal-backdrop" onClick={onClose}></div>

            <div className="asset-modal">
                <div className="modal-header-modern">
                    <div>
                        <div className="modal-title text-danger">{title}</div>
                        <div className="modal-subtitle text-muted">
                            Please review the information below.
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
                    <div className="error-message-box">
                        <i className="bi bi-exclamation-triangle-fill text-danger"></i>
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

export default FailedModal
