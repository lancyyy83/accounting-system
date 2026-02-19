import React from 'react'
import type { ObligationDetail } from '../../../Approval/types'

interface ObligationDetailsModalProps {
    selectedObligation: ObligationDetail
    setSelectedObligation: (val: ObligationDetail | null) => void
    getFundClusterDescription: (code: string) => string
    getProgramProjectDescription: (code: string) => string
    getUacsDescription: (code: string) => string
}

const ObligationDetailsModal: React.FC<ObligationDetailsModalProps> = ({ 
    selectedObligation, 
    setSelectedObligation,
    getFundClusterDescription,
    getProgramProjectDescription,
    getUacsDescription
}) => {
    return (
        <>
            <div className="modal fade show d-block" tabIndex={-1}>
                <div className="modal-dialog modal-dialog-centered modal-xl">
                    <div className="modal-content rounded-4 border-0 shadow">
                        <div className="modal-header">
                            <div>
                                <h5 className="modal-title">Obligation Request Details</h5>
                                <small className="text-muted">OBR ID: {selectedObligation.obr_id}</small>
                            </div>
                            <button className="btn-close" onClick={() => setSelectedObligation(null)} />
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
                                                    <div className="fw-medium">{selectedObligation.created_at?.split('T')[0]}</div>
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label text-muted small">Created By</label>
                                                    <div className="fw-medium">
                                                        {selectedObligation.created_by || '—'}
                                                    </div>
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label text-muted small">Fund</label>
                                                    <div className="fw-medium">{selectedObligation.fund_name}</div>
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label text-muted small">Department</label>
                                                    <div className="fw-medium">{selectedObligation.dept_name}</div>
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label text-muted small">Payee</label>
                                                    <div className="fw-medium">{selectedObligation.payee}</div>
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label text-muted small">Fund Cluster Code</label>
                                                    <div className="fw-medium">{getFundClusterDescription(selectedObligation.fund_cluster_code)}</div>
                                                </div>
                                                <div className="col-12">
                                                    <label className="form-label text-muted small">Address</label>
                                                    <div className="fw-medium">{selectedObligation.address}</div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="col-md-4 border-start ps-4">
                                            <div className="mb-4">
                                                <label className="form-label text-muted small">Verified By</label>
                                                <div className="fw-medium text-success">{selectedObligation.verified_by || '—'}</div>
                                                <div className="text-muted smaller">
                                                    {selectedObligation.verified_at ? new Date(selectedObligation.verified_at).toLocaleString() : ''}
                                                </div>
                                            </div>

                                            {selectedObligation.approved_by && (
                                                <div className="mb-4">
                                                    <label className="form-label text-muted small text-primary">Approved By</label>
                                                    <div className="fw-medium text-primary">{selectedObligation.approved_by}</div>
                                                    <div className="text-muted smaller">
                                                        {selectedObligation.approved_at ? new Date(selectedObligation.approved_at).toLocaleString() : ''}
                                                    </div>
                                                </div>
                                            )}

                                            {selectedObligation.rejected_by && (
                                                <div className="mb-4">
                                                    <label className="form-label text-muted small text-danger">Rejected By</label>
                                                    <div className="fw-medium text-danger">{selectedObligation.rejected_by}</div>
                                                    <div className="text-muted smaller">
                                                        {selectedObligation.rejected_at ? new Date(selectedObligation.rejected_at).toLocaleString() : ''}
                                                    </div>
                                                    {selectedObligation.reject_msg && (
                                                        <div className="mt-2 p-2 rounded small" style={{ backgroundColor: '#fff5f5', border: '1px solid #feb2b2', color: '#c53030' }}>
                                                            <strong>Reason:</strong> {selectedObligation.reject_msg}
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Classification */}
                                <div className="form-section mb-4">
                                    <hr></hr>
                                    <h6 className="section-title mb-3">
                                        <i className="bi bi-diagram-3 me-2"></i>
                                        Classification & Details
                                    </h6>
                                    <div className="row g-3">
                                        <div className="col-md-4">
                                            <label className="form-label text-muted small">MFO/PAP Code</label>
                                            <div className="fw-medium">{getProgramProjectDescription(selectedObligation.mfo_pap)}</div>
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label text-muted small">Procurement Type</label>
                                            <div className="fw-medium">{selectedObligation.procurement_type}</div>
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label text-muted small">Purpose</label>
                                            <div className="fw-medium">{selectedObligation.purpose}</div>
                                        </div>
                                    </div>
                                    <hr></hr>
                                </div>

                                {/* Line Items */}
                                <div className="form-section mb-4">
                                    <h6 className="section-title mb-3">
                                        <i className="bi bi-list-ul me-2"></i>
                                        Particulars & Amounts
                                    </h6>
                                    <div className="table-responsive">
                                        <table className="table table-bordered">
                                            <thead className="table-light">
                                                <tr>
                                                    <th>Particulars</th>
                                                    <th>UACS Code</th>
                                                    <th>Description</th>
                                                    {selectedObligation.procurement_type === 'Goods' && <th>Quantity</th>}
                                                    <th className="text-end">Amount</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {selectedObligation.lineItems?.map((item, idx) => (
                                                    <tr key={idx}>
                                                        <td>{item.particulars}</td>
                                                        <td>{getUacsDescription(item.uacs_code)}</td>
                                                        <td>{item.description || '—'}</td>
                                                        {selectedObligation.procurement_type === 'Goods' && <td>{item.quantity || '—'}</td>}
                                                        <td className="text-end">₱{Number(item.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                            <tfoot>
                                                <tr className="table-light">
                                                    <td colSpan={selectedObligation.procurement_type === 'Goods' ? 4 : 3} className="text-end fw-bold">
                                                        Total Amount:
                                                    </td>
                                                    <td className="text-end fw-bold">₱{Number(selectedObligation.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                                                </tr>
                                            </tfoot>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button className="btn btn-outline-primary" onClick={() => setSelectedObligation(null)}>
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

export default ObligationDetailsModal
