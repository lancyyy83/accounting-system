interface JevDetailsModalProps {
    viewingJev: any
    onClose: () => void
}

function JevDetailsModal({ viewingJev, onClose }: JevDetailsModalProps) {
    if (!viewingJev) return null

    return (
        <>
            <div className="modal fade show d-block" tabIndex={-1}>
                <div className="modal-dialog modal-dialog-centered modal-xl">
                    <div className="modal-content rounded-4 border-0 shadow">
                        <div className="modal-header modern-header">
                            <h5 className="modal-title">
                                <i className="bi bi-journal-text me-2"></i>
                                Journal Entry Voucher Details
                            </h5>
                            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
                        </div>

                        <div className="modal-body">
                            <div className="card-body">

                                <div className="form-section mb-4">
                                    <h6 className="section-title-modern">
                                        <i className="bi bi-info-circle me-2"></i>
                                        Basic Information
                                    </h6>

                                    <div className="status-row mb-3">
                                        <span className="status-label">Status</span>
                                        <span className={`status-pill ${viewingJev.status === 0 ? 'warning' :
                                            viewingJev.status === 2 ? 'danger' :
                                                viewingJev.status === 3 ? 'success' :
                                                    viewingJev.status === 4 ? 'primary' : 'secondary'
                                            }`}>
                                            {viewingJev.status === 0 ? 'Pending' :
                                                viewingJev.status === 2 ? 'Rejected' :
                                                    viewingJev.status === 3 ? 'Approved' :
                                                        viewingJev.status === 4 ? 'Paid' : 'Unknown'}
                                        </span>
                                    </div>

                                    <div className="row g-2">
                                        <div className="col-md-8">
                                            <div className="row g-2">
                                                <div className="col-md-6">
                                                    <label className="form-label text-muted small">JEV ID</label>
                                                    <div className="fw-medium">{viewingJev.jev_id}</div>
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label text-muted small">Related OBR</label>
                                                    <div className="fw-medium">{viewingJev.obr_id}</div>
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label text-muted small">JEV Date</label>
                                                    <div className="fw-medium">{viewingJev.jev_date ? new Date(viewingJev.jev_date).toLocaleDateString() : '—'}</div>
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label text-muted small">Payee</label>
                                                    <div className="fw-medium">{viewingJev.payee || '—'}</div>
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label text-muted small">Remaining Balance</label>
                                                    <div className="fw-medium">{viewingJev.remaining_balance !== null && viewingJev.remaining_balance !== undefined ? `₱${Number(viewingJev.remaining_balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '—'}</div>
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label text-muted small">Department</label>
                                                    <div className="fw-medium">{viewingJev.dept_name || '—'}</div>
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label text-muted small">Fund</label>
                                                    <div className="fw-medium">{viewingJev.fund_name || '—'}</div>
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label text-muted small">Created By</label>
                                                    <div className="fw-medium">{viewingJev.created_by || '—'}</div>
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label text-muted small">Created At</label>
                                                    <div className="fw-medium">{viewingJev.created_at ? new Date(viewingJev.created_at).toLocaleString() : '—'}</div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-md-4 ps-4">
                                            <div className="col-md-13 ps-4">

                                                <div className={`approval-card verified ${viewingJev.verified_by ? 'completed' : 'pending'}`}>
                                                    <div className="approval-title">
                                                        <i className="bi bi-shield-check me-2"></i>
                                                        Verified
                                                    </div>

                                                    <div className="approval-name">
                                                        {viewingJev.verified_by || 'Pending'}
                                                    </div>

                                                    {viewingJev.verified_at && (
                                                        <div className="approval-date">
                                                            {new Date(viewingJev.verified_at).toLocaleString()}
                                                        </div>
                                                    )}
                                                </div>

                                                <div className={`approval-card approved ${viewingJev.approved_by ? 'completed' : 'pending'}`}>
                                                    <div className="approval-title">
                                                        <i className="bi bi-patch-check me-2"></i>
                                                        Approved
                                                    </div>

                                                    <div className="approval-name">
                                                        {viewingJev.approved_by || 'Pending'}
                                                    </div>

                                                    {viewingJev.approved_at && (
                                                        <div className="approval-date">
                                                            {new Date(viewingJev.approved_at).toLocaleString()}
                                                        </div>
                                                    )}
                                                </div>

                                            </div>
                                        </div>
                                    </div>
                                    <hr />
                                </div>

                                <div className="form-section mb-4">
                                    <h6 className="section-title-modern">

                                        <i className="bi bi-list-ul me-2"></i>
                                        Journal Entry Lines
                                    </h6>
                                    <div className="table-responsive">
                                        <table className="table modern-table">
                                            <thead>
                                                <tr>
                                                    <th>Line</th>
                                                    <th>Account Code</th>
                                                    <th>Description</th>
                                                    <th className="text-end">Debit</th>
                                                    <th className="text-end">Credit</th>
                                                    <th className="text-center">Credit Status</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {viewingJev.lineItems && viewingJev.lineItems.length > 0 ? (
                                                    viewingJev.lineItems.map((item: any, idx: number) => (
                                                        <tr key={idx}>
                                                            <td>{item.line_id || idx + 1}</td>
                                                            <td>{item.account_code || '—'}</td>
                                                            <td>{item.description || '—'}</td>
                                                            <td className="text-end">₱{Number(item.debit || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                                                            <td className="text-end">₱{Number(item.credit || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                                                            <td className="text-center">
                                                                <span className={`badge ${item.credit_status ? 'bg-success' : 'bg-danger'}`}>{item.credit_status ? 'No Liability' : 'Has Liability'}</span>
                                                            </td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan={6} className="text-center text-muted">
                                                            No line items available
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                            {viewingJev.lineItems && viewingJev.lineItems.length > 0 && (
                                                <tfoot>
                                                    <tr className="table-light">
                                                        <td colSpan={3} className="text-end fw-bold">
                                                            Totals:
                                                        </td>
                                                        <td className="text-end fw-bold">₱{viewingJev.lineItems.reduce((sum: number, item: any) => sum + (Number(item.debit) || 0), 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                                                        <td className="text-end fw-bold">₱{viewingJev.lineItems.reduce((sum: number, item: any) => sum + (Number(item.credit) || 0), 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                                                        <td></td>
                                                    </tr>
                                                </tfoot>
                                            )}
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button className="btn btn-outline-secondary return-btn" onClick={onClose}>
                                Return to List
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="modal-backdrop fade show"></div>
        </>
    )
}

export default JevDetailsModal
