interface ObligationDetailsModalProps {
    viewingItem: any
    onClose: () => void
    onViewJev: (jevId: string) => void
}

function ObligationDetailsModal({ viewingItem, onClose, onViewJev }: ObligationDetailsModalProps) {
    if (!viewingItem) return null

    return (
        <>
            <div className="modal fade show d-block" tabIndex={-1}>
                <div className="modal-dialog modal-dialog-centered modal-xl">
                    <div className="modal-content rounded-4 border-0 shadow">
                        <div className="modal-header">
                            <div>
                                <h5 className="modal-title">
                                    {viewingItem.transactionType === 'JEV'
                                        ? 'Journal Entry Voucher Details'
                                        : 'Obligation Request Details'}
                                </h5>
                                <small className="text-muted">
                                    {viewingItem.transactionType === 'JEV'
                                        ? `JEV ID: ${viewingItem.jev_id}`
                                        : `OBR ID: ${viewingItem.obr_id}`}
                                </small>
                            </div>
                            <button className="btn-close" onClick={onClose} />
                        </div>

                        <div className="modal-body">
                            <div className="obr-container">
                                {/* Basic Information */}
                                <div className="form-section mb-4">
                                    <h6 className="section-title mb-3">
                                        <i className="bi bi-info-circle me-2"></i>
                                        Basic Information
                                    </h6>
                                    <div className="row">
                                        <div className="col-md-8">
                                            <div className="row g-3">
                                                <div className="col-md-6">
                                                    <label className="form-label text-muted small">Date</label>
                                                    <div className="fw-medium">
                                                        {viewingItem.created_at
                                                            ? new Date(viewingItem.created_at).toLocaleDateString()
                                                            : '—'}
                                                    </div>
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label text-muted small">Fund</label>
                                                    <div className="fw-medium">{viewingItem.fund_name || '—'}</div>
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label text-muted small">Department</label>
                                                    <div className="fw-medium">{viewingItem.dept_name || '—'}</div>
                                                </div>
                                                {viewingItem.transactionType !== 'JEV' && (
                                                    <>
                                                        <div className="col-md-6">
                                                            <label className="form-label text-muted small">Remaining Balance</label>
                                                            <div className="fw-medium">
                                                                {viewingItem.remaining_balance !== null && viewingItem.remaining_balance !== undefined
                                                                    ? `₱${Number(viewingItem.remaining_balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                                                                    : '—'}
                                                            </div>
                                                        </div>
                                                        <div className="col-md-6">
                                                            <label className="form-label text-muted small">Created By</label>
                                                            <div className="fw-medium">{viewingItem.created_by || '—'}</div>
                                                        </div>
                                                        <div className="col-md-6">
                                                            <label className="form-label text-muted small">Payee</label>
                                                            <div className="fw-medium">{viewingItem.payee || '—'}</div>
                                                        </div>
                                                        <div className="col-md-6">
                                                            <label className="form-label text-muted small">Fund Cluster Code</label>
                                                            <div className="fw-medium">{viewingItem.fund_cluster_code || '—'}</div>
                                                        </div>
                                                        <div className="col-12">
                                                            <label className="form-label text-muted small">Address</label>
                                                            <div className="fw-medium">{viewingItem.address || '—'}</div>
                                                        </div>
                                                    </>
                                                )}
                                                {viewingItem.transactionType === 'JEV' && (
                                                    <>
                                                        <div className="col-md-6">
                                                            <label className="form-label text-muted small">JEV Date</label>
                                                            <div className="fw-medium">
                                                                {viewingItem.jev_date
                                                                    ? new Date(viewingItem.jev_date).toLocaleDateString()
                                                                    : '—'}
                                                            </div>
                                                        </div>
                                                        <div className="col-md-6">
                                                            <label className="form-label text-muted small">Related OBR ID</label>
                                                            <div className="fw-medium">{viewingItem.obr_id || '—'}</div>
                                                        </div>
                                                        <div className="col-md-6">
                                                            <label className="form-label text-muted small">Payee</label>
                                                            <div className="fw-medium">{viewingItem.payee || '—'}</div>
                                                        </div>
                                                        <div className="col-md-6">
                                                            <label className="form-label text-muted small">Remaining Balance</label>
                                                            <div className="fw-medium">
                                                                {viewingItem.remaining_balance !== null && viewingItem.remaining_balance !== undefined
                                                                    ? `₱${Number(viewingItem.remaining_balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                                                                    : '—'}
                                                            </div>
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                        <div className="col-md-4 border-start ps-4">
                                            <div className="mb-4">
                                                <label className="form-label text-muted small">Verified By</label>
                                                <div className="fw-medium text-success">{viewingItem.verified_by || '—'}</div>
                                                <div className="text-muted smaller">
                                                    {viewingItem.verified_at ? new Date(viewingItem.verified_at).toLocaleString() : ''}
                                                </div>
                                            </div>
                                            <div>
                                                <label className="form-label text-muted small">Approved By</label>
                                                <div className="fw-medium text-primary">{viewingItem.approved_by || '—'}</div>
                                                <div className="text-muted smaller">
                                                    {viewingItem.approved_at ? new Date(viewingItem.approved_at).toLocaleString() : ''}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Classification */}
                                {viewingItem.transactionType !== 'JEV' && (
                                    <div className="form-section mb-4">
                                        <hr />
                                        <h6 className="section-title mb-3">
                                            <i className="bi bi-diagram-3 me-2"></i>
                                            Classification & Details
                                        </h6>
                                        <div className="row g-3">
                                            <div className="col-md-4">
                                                <label className="form-label text-muted small">MFO/PAP Code</label>
                                                <div className="fw-medium">{viewingItem.mfo_pap || '—'}</div>
                                            </div>
                                            <div className="col-md-4">
                                                <label className="form-label text-muted small">Procurement Type</label>
                                                <div className="fw-medium">{viewingItem.procurement_type || '—'}</div>
                                            </div>
                                            <div className="col-12">
                                                <label className="form-label text-muted small">Purpose</label>
                                                <div className="fw-medium">{viewingItem.purpose || '—'}</div>
                                            </div>
                                        </div>
                                        <hr />
                                    </div>
                                )}

                                {/* JEV Comments */}
                                {viewingItem.transactionType === 'JEV' && (
                                    <div className="form-section mb-4">
                                        <hr />
                                        <div className="row g-3">
                                            <div className="col-12">
                                                <label className="form-label text-muted small">Comments</label>
                                                <div className="fw-medium">{viewingItem.comments || '—'}</div>
                                            </div>
                                        </div>
                                        <hr />
                                    </div>
                                )}

                                {/* Line Items */}
                                <div className="form-section mb-4">
                                    <h6 className="section-title mb-3">
                                        <i className="bi bi-list-ul me-2"></i>
                                        {viewingItem.transactionType === 'JEV'
                                            ? 'Journal Entry Lines'
                                            : 'Particulars & Amounts'}
                                    </h6>
                                    <div className="table-responsive">
                                        <table className="table table-bordered">
                                            <thead className="table-light">
                                                <tr>
                                                    {viewingItem.transactionType === 'JEV' ? (
                                                        <>
                                                            <th>Line</th>
                                                            <th className="text-end">Debit</th>
                                                            <th className="text-end">Credit</th>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <th>Particulars</th>
                                                            <th>UACS Code</th>
                                                            <th>Description</th>
                                                            {viewingItem.procurement_type === 'Goods' && <th>Quantity</th>}
                                                            <th className="text-end">Amount</th>
                                                        </>
                                                    )}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {viewingItem.lineItems && viewingItem.lineItems.length > 0 ? (
                                                    viewingItem.lineItems.map((item: any, idx: number) => (
                                                        <tr key={idx}>
                                                            {viewingItem.transactionType === 'JEV' ? (
                                                                <>
                                                                    <td>{item.line_id || idx + 1}</td>
                                                                    <td className="text-end">
                                                                        ₱{Number(item.debit || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                                    </td>
                                                                    <td className="text-end">
                                                                        ₱{Number(item.credit || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                                    </td>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <td>{item.particulars}</td>
                                                                    <td>{item.uacs_code}</td>
                                                                    <td>{item.description || '—'}</td>
                                                                    {viewingItem.procurement_type === 'Goods' && <td>{item.quantity || '—'}</td>}
                                                                    <td className="text-end">
                                                                        ₱{Number(item.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                                    </td>
                                                                </>
                                                            )}
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan={viewingItem.transactionType === 'JEV' ? 3 : (viewingItem.procurement_type === 'Goods' ? 5 : 4)} className="text-center text-muted">
                                                            No line items available
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                            {viewingItem.lineItems && viewingItem.lineItems.length > 0 && (
                                                <tfoot>
                                                    <tr className="table-light">
                                                        <td
                                                            colSpan={
                                                                viewingItem.transactionType === 'JEV'
                                                                    ? 2
                                                                    : (viewingItem.procurement_type === 'Goods' ? 4 : 3)
                                                            }
                                                            className="text-end fw-bold"
                                                        >
                                                            Total Amount:
                                                        </td>
                                                        <td className="text-end fw-bold">
                                                            ₱{Number(viewingItem.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                        </td>
                                                    </tr>
                                                </tfoot>
                                            )}
                                        </table>
                                    </div>
                                </div>

                                {/* Related JEVs Section - Only show for OBR */}
                                {viewingItem.transactionType === 'OBR' && viewingItem.relatedJevs && viewingItem.relatedJevs.length > 0 && (
                                    <div className="form-section mb-4">
                                        <h6 className="section-title mb-3">
                                            <i className="bi bi-journal-text me-2"></i>
                                            Related Journal Entry Vouchers ({viewingItem.relatedJevs.length})
                                        </h6>
                                        <div className="table-responsive">
                                            <table className="table table-hover">
                                                <thead className="table-light">
                                                    <tr>
                                                        <th>JEV ID</th>
                                                        <th>JEV Date</th>
                                                        <th>Created At</th>
                                                        <th>Created By</th>
                                                        <th>Status</th>
                                                        <th className="text-center">Action</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {viewingItem.relatedJevs.map((jev: any) => (
                                                        <tr key={jev.jev_id}>
                                                            <td className="fw-medium">{jev.jev_id}</td>
                                                            <td>{jev.jev_date ? new Date(jev.jev_date).toLocaleDateString() : '—'}</td>
                                                            <td>{new Date(jev.created_at).toLocaleString('en-US', {
                                                                day: '2-digit',
                                                                month: 'short',
                                                                hour: '2-digit',
                                                                minute: '2-digit',
                                                                hour12: true
                                                            })}</td>
                                                            <td>{jev.first_name && jev.last_name ? `${jev.first_name} ${jev.last_name}` : jev.created_by || '—'}</td>
                                                            <td>
                                                                <span className={`badge ${jev.status === 0 ? 'bg-warning' :
                                                                        jev.status === 3 ? 'bg-success' :
                                                                            jev.status === 4 ? 'bg-primary' :
                                                                                'bg-secondary'
                                                                    }`}>
                                                                    {jev.status === 0 ? 'Pending' :
                                                                        jev.status === 3 ? 'Approved' :
                                                                            jev.status === 4 ? 'Paid' :
                                                                                'Unknown'}
                                                                </span>
                                                            </td>
                                                            <td className="text-center">
                                                                <button
                                                                    className="btn btn-sm btn-outline-primary"
                                                                    onClick={() => onViewJev(jev.jev_id)}
                                                                >
                                                                    <i className="bi bi-eye me-1"></i>
                                                                    View Details
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}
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

export default ObligationDetailsModal
