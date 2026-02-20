interface OrgMemberActionModalProps {
    memberName: string
    positionTitle: string
    onClose: () => void
    onEdit: () => void
    onDelete: () => void
}

function OrgMemberActionModal({
    memberName,
    positionTitle,
    onClose,
    onEdit,
    onDelete,
}: OrgMemberActionModalProps) {
    return (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }} onClick={onClose}>
            <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
                <div className="modal-content shadow border-0">
                    <div className="modal-header modern-header text-white">
                        <h5 className="modal-title">Position Actions</h5>
                        <button className="btn-close btn-close-white" onClick={onClose}></button>
                    </div>

                    <div className="modal-body text-center">
                        <h6 className="fw-bold">{memberName}</h6>
                        <p className="text-muted mb-4">{positionTitle}</p>

                        <div className="d-flex justify-content-center gap-3">
                            <button className="btn btn-outline-primary px-4" onClick={onEdit}>
                                <i className="bi bi-pencil me-2"></i>
                                Edit
                            </button>
                            <button className="btn btn-outline-danger px-4" onClick={onDelete}>
                                <i className="bi bi-trash me-2"></i>
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default OrgMemberActionModal