interface JevDetailsModalProps {
    viewingJev: any
    onClose: () => void
}

function JevDetailsModal({ viewingJev, onClose }: JevDetailsModalProps) {
    if (!viewingJev) return null

    return (
        <>
            <div className="modal fade show d-block" tabIndex={-1}>
                <div className="modal-dialog modal-xl">
                    <div className="modal-content">
                        <div className="modal-header bg-primary text-white">
                            <h5 className="modal-title">
                                <i className="bi bi-journal-text me-2"></i>
                                Journal Entry Voucher Details
                            </h5>
                            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
                        </div>

                        <div className="modal-body">
                            <div className="card-body">
                                {/* Basic Information */}
                                <div className="form-section mb-4">
                                    <h6 className="section-title mb-3">
                                        <i className="bi bi-info-circle me-2"></i>
                                        Basic Information
                                    </h6>
                                    <div className="row g-3">
                                        <div className="col-md-8">
                                            <div className="row g-3">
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
                                                    <div className="fw-medium">
                                                        {viewingJev.jev_date 
                                                            ? new Date(viewingJev.jev_date).toLocaleDateString() 
                                                            : '—'}
                                                    </div>
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label text-muted small">Payee</label>
                                                    <div className="fw-medium">{viewingJev.payee || '—'}</div>
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label text-muted small">Remaining Balance</label>
                                                    <div className="fw-medium">
                                                        {viewingJev.remaining_balance !== null && viewingJev.remaining_balance !== undefined
                                                            ? `₱${Number(viewingJev.remaining_balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                                                            : '—'}
                                                    </div>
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
                                                    <div className="fw-medium">
                                                        {viewingJev.created_at 
                                                            ? new Date(viewingJev.created_at).toLocaleString() 
                                                            : '—'}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="col-md-4 border-start ps-4">
                                            <div className="mb-4">
                                                <label className="form-label text-muted small">Verified By</label>
                                                <div className="fw-medium text-success">{viewingJev.verified_by || '—'}</div>
                                                <div className="text-muted smaller">
                                                    {viewingJev.verified_at ? new Date(viewingJev.verified_at).toLocaleString() : ''}
                                                </div>
                                            </div>
                                            <div className="mb-4">
                                                <label className="form-label text-muted small">Approved By</label>
                                                <div className="fw-medium text-primary">{viewingJev.approved_by || '—'}</div>
                                                <div className="text-muted smaller">
                                                    {viewingJev.approved_at ? new Date(viewingJev.approved_at).toLocaleString() : ''}
                                                </div>
                                            </div>
                                            <div className="col-md-12">
                                                <label className="form-label text-muted small">Status</label>
                                                <div>
                                                    <span className={`badge ${
                                                        viewingJev.status === 0 ? 'bg-warning' :
                                                        viewingJev.status === 3 ? 'bg-success' :
                                                        viewingJev.status === 4 ? 'bg-primary' :
                                                        'bg-secondary'
                                                    }`}>
                                                        {viewingJev.status === 0 ? 'Pending' :
                                                         viewingJev.status === 3 ? 'Approved' :
                                                         viewingJev.status === 4 ? 'Paid' :
                                                         'Unknown'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <hr />
                                </div>

                                {/* Journal Entry Lines */}
                                <div className="form-section mb-4">
                                    <h6 className="section-title mb-3">
                                        <i className="bi bi-list-ul me-2"></i>
                                        Journal Entry Lines
                                    </h6>
                                    <div className="table-responsive">
                                        <table className="table table-bordered">
                                            <thead className="table-light">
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
                                                            <td className="text-end">
                                                                ₱{Number(item.debit || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                            </td>
                                                            <td className="text-end">
                                                                ₱{Number(item.credit || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                            </td>
                                                            <td className="text-center">
                                                                <span className={`badge ${item.credit_status ? 'bg-success' : 'bg-danger'}`}>
                                                                    {item.credit_status ? 'No Liability' : 'Has Liability'}
                                                                </span>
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
                                                        <td className="text-end fw-bold">
                                                            ₱{viewingJev.lineItems.reduce((sum: number, item: any) => sum + (Number(item.debit) || 0), 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                        </td>
                                                        <td className="text-end fw-bold">
                                                            ₱{viewingJev.lineItems.reduce((sum: number, item: any) => sum + (Number(item.credit) || 0), 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                        </td>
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
                            <button className="btn btn-outline-primary" onClick={onClose}>
                                <i className="bi bi-x-circle me-1"></i>
                                Close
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
