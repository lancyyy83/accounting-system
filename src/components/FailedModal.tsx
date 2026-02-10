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
            <div className="modal-backdrop fade show" onClick={onClose}></div>
            <div className="modal fade show d-block" tabIndex={-1}>
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content">
                        <div className="modal-header border-0">
                            <h5 className="modal-title text bold text-danger">{title}</h5>
                            <button type="button" className="btn-close" onClick={onClose}></button>
                        </div>

                        <div className="modal-body text-center py-4">
                            <div className="failed-icon mb-3">
                                <i
                                    className="bi bi-x-circle-fill text-danger"
                                    style={{ fontSize: '4rem' }}
                                ></i>
                            </div>
                            <p className="mb-0">{message}</p>
                        </div>

                        <div className="modal-footer border-0">
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={onClose}
                            >
                                OK
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default FailedModal
