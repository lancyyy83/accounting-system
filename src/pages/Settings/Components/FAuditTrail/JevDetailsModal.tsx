import React from 'react'

interface JevDetailsModalProps {
    selectedJev: any
    setSelectedJev: (val: any | null) => void
    getUacsDescription: (code: string) => string
}

const JevDetailsModal: React.FC<JevDetailsModalProps> = ({ selectedJev, setSelectedJev, getUacsDescription }) => {

    const isRejected = !!selectedJev.rejected_by
    return (
        <>
            <div className="modal fade show d-block" tabIndex={-1}>
                <div className="modal-dialog modal-dialog-centered modal-lg">
                    <div className="modal-content rounded-4 border-0 shadow">
                        <div className="modal-header">
                            <div>
                                <h5 className="modal-title">Journal Entry Voucher Details</h5>
                                <small className="text-muted">JEV ID: {selectedJev.jev_id}</small>
                            </div>
                            <button className="btn-close" onClick={() => setSelectedJev(null)} />
                        </div>

                        <div className="modal-body">
                            <div className="row">
                                <div className="col-md-8">
                                    <div className="row g-3">
                                        <div className="col-md-6">
                                            <label className="text-muted small">Date</label>
                                            <div className="fw-medium">{selectedJev.jev_date?.split('T')[0]}</div>
                                        </div>
                                        <div className="col-md-6">
                                            <label className="text-muted small">Created By</label>
                                            <div className="fw-medium">
                                                {selectedJev.created_by || '—'}
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <label className="text-muted small">Reference OBR</label>
                                            <div className="fw-medium text-primary">{selectedJev.obr_id}</div>
                                        </div>
                                        <div className="col-md-6">
                                            <label className="text-muted small">Payee</label>
                                            <div className="fw-medium">{selectedJev.payee}</div>
                                        </div>
                                    </div>
                                </div>

                                <div className="col-md-4 border-start ps-4">
                                    <div className="mb-4">
                                        <label className="text-muted small">Verified By</label>
                                        <div className="fw-medium text-success">{selectedJev.verified_by || '—'}</div>
                                        <div className="text-muted smaller">
                                            {selectedJev.verified_at ? new Date(selectedJev.verified_at).toLocaleString() : ''}
                                        </div>
                                    </div>

                                    {!isRejected && selectedJev.approved_by && (
                                        <div className="mb-4">
                                            <label className="text-muted small text-primary">Approved By</label>
                                            <div className="fw-medium text-primary">{selectedJev.approved_by}</div>
                                            <div className="text-muted smaller">
                                                {selectedJev.approved_at ? new Date(selectedJev.approved_at).toLocaleString() : ''}
                                            </div>
                                        </div>
                                    )}

                                    {selectedJev.rejected_by && (
                                        <div className="mb-4">
                                            <label className="text-muted small text-danger">Rejected By</label>
                                            <div className="fw-medium text-danger">{selectedJev.rejected_by}</div>
                                            <div className="text-muted smaller">
                                                {selectedJev.rejected_at ? new Date(selectedJev.rejected_at).toLocaleString() : ''}
                                            </div>
                                            {selectedJev.reject_msg && (
                                                <div className="mt-2 p-2 rounded small" style={{ backgroundColor: '#fff5f5', border: '1px solid #feb2b2', color: '#c53030' }}>
                                                    <strong>Reason:</strong> {selectedJev.reject_msg}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="mt-4 mb-4">
                                <label className="text-muted small">Comments / Remarks</label>
                                <div className="p-3 bg-light rounded">{selectedJev.comments || 'No comments'}</div>
                            </div>

                            <table className="table table-bordered">
                                <thead className="table-light">
                                    <tr>
                                        <th>Description</th>
                                        <th className="text-end">Debit</th>
                                        <th className="text-end">Credit</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedJev.lines?.map((line: any, idx: number) => (
                                        <tr key={idx}>
                                            <td className="text-muted italic">{getUacsDescription(line.uacs_code)}</td>
                                            <td className="text-end fw-bold text-success">₱{Number(line.debit).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
                                            <td className="text-end fw-bold text-danger">₱{Number(line.credit).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="modal-footer">
                            <button className="btn btn-outline-primary" onClick={() => setSelectedJev(null)}>
                                <i className="bi bi-x-circle me-1"></i> Close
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
