import React, { useState, useRef, useEffect } from 'react'
import SuccessModal from '../../components/SuccessModal'
import FailedModal from '../../components/FailedModal'
import { getCurrentUserActionPermissions } from '../../config/routeAccess'

function Content() {
    const permissions = getCurrentUserActionPermissions()
    const canCreateJev = permissions?.transactionEntry?.canCreate ?? false
    interface DraftEntry {
        no: number
        jevNo: string
        date: string
        uacsCode: string
        description: string
        debitAmount: string
        creditAmount: string
        payee: string
        fundCluster: string
        attachment: string
    }

    interface ObrLineItem {
        id?: number
        obr_id?: string
        particulars: string
        uacs_code: string
        quantity?: number
        amount: number
        line_number?: number
    }

    interface Obligation {
        obr_id: string
        dept_id: string
        dept_name: string
        fund_name: string
        payee: string
        fund_cluster_code: string
        address: string
        mfo_pap: string
        purpose: string
        amount: number
        remaining_balance: number
        procurement_type: string
        created_at: string
        lineItems?: ObrLineItem[]
    }

    const fileInputRef = useRef<HTMLInputElement>(null)

    const [showObligationsModal, setShowObligationsModal] = useState(false)
    const [showSuccessModal, setShowSuccessModal] = useState(false)
    const [showFailedModal, setShowFailedModal] = useState(false)
    const [failedModalContent, setFailedModalContent] = useState({ title: '', message: '', })
    const [successMessage, setSuccessMessage] = useState('')
    const [obligations, setObligations] = useState<Obligation[]>([])
    const [searchTerm, setSearchTerm] = useState('')
    const [loading, setLoading] = useState(false)
    const [selectedObligation, setSelectedObligation] = useState<Obligation | null>(null)
    const [obrLineItems, setObrLineItems] = useState<ObrLineItem[]>([])
    const [totalAmount, setTotalAmount] = useState(0)

    const formatMoney = (value: number | string) => {
        const num = Number(value) || 0
        return num.toLocaleString('en-PH', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })
    }

    const [formData, setFormData] = useState({
        jevDate: new Date().toISOString().split('T')[0],
        debitAmount: '0.00',
        creditAmount: '0.00',
        comments: '',
    })

    useEffect(() => {
        fetchApprovedObligations()
    }, [])

    const fetchApprovedObligations = async () => {
        setLoading(true)
        try {
            const response = await fetch('http://localhost:3001/api/obligations')
            const data = await response.json()
            setObligations(data.filter((o: any) => o.status === 3))
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    const fetchObligationDetails = async (obrId: string) => {
        try {
            const response = await fetch(`http://localhost:3001/api/obligations/${obrId}`)
            return await response.json()
        } catch (error) {
            console.error(error)
            return null
        }
    }

    const handleSelectObligation = async (obl: Obligation) => {
        const full = await fetchObligationDetails(obl.obr_id)
        if (!full) return

        setSelectedObligation(full)
        setObrLineItems(full.lineItems || [])

        // Use remaining_balance for validation, fall back to amount or line items sum for older records
        const balance = full.remaining_balance !== null && full.remaining_balance !== undefined ? Number(full.remaining_balance) : Number(full.amount)

        const total = balance || (full.lineItems || []).reduce((sum: number, i: ObrLineItem) => sum + Number(i.amount), 0)
        setTotalAmount(total)

        setFormData({
            jevDate: new Date().toISOString().split('T')[0],
            debitAmount: '0.00',
            creditAmount: '0.00',
            comments: '',
        })

        setShowObligationsModal(false)
    }

    const filteredObligations = obligations.filter((o) => o.obr_id.toLowerCase().includes(searchTerm.toLowerCase()) || o.payee.toLowerCase().includes(searchTerm.toLowerCase()) || o.dept_name.toLowerCase().includes(searchTerm.toLowerCase()))

    const handleSave = async () => {
        if (!canCreateJev) {
            setFailedModalContent({
                title: 'Access Restricted',
                message: 'You do not have permission to create a journal entry voucher.',
            })
            setShowFailedModal(true)
            return
        }
        if (!selectedObligation) {
            setFailedModalContent({
                title: 'No Obligation Selected',
                message: 'Please select an obligation first before saving the JEV.',
            })
            setShowFailedModal(true)
            return
        }

        const userStr = localStorage.getItem('user')
        if (!userStr) {
            setFailedModalContent({
                title: 'Authentication Required',
                message: 'Please login to save the journal entry.',
            })
            setShowFailedModal(true)
            return
        }
        const user = JSON.parse(userStr)

        const debit = parseFloat(formData.debitAmount) || 0
        const credit = parseFloat(formData.creditAmount) || 0

        if (debit + credit > totalAmount) {
            setFailedModalContent({
                title: 'Amount Exceeded',
                message: `Total amount (₱${(debit + credit).toLocaleString()}) exceeds remaining balance (₱${totalAmount.toLocaleString()}).`,
            })
            setShowFailedModal(true)
            return
        }

        if (debit === 0 && credit === 0) {
            setFailedModalContent({
                title: 'Invalid Entry',
                message: 'Please enter debit or credit amount.',
            })
            setShowFailedModal(true)
            return
        }

        if (!formData.comments.trim()) {
            setFailedModalContent({
                title: 'Comments Required',
                message: 'Please enter comments or remarks before saving the Journal Entry Voucher.',
            })
            setShowFailedModal(true)
            return
        }

        const jevData = {
            obrId: selectedObligation.obr_id,
            jevDate: formData.jevDate,
            comments: formData.comments,
            createdById: user.user_id,
            debit: debit,
            credit: credit,
        }

        try {
            const response = await fetch('http://localhost:3001/api/jev', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(jevData),
            })

            const result = await response.json()

            if (result.success) {
                setSuccessMessage(`JEV ${result.jevId} created successfully!`)
                setShowSuccessModal(true)

                // Reset form
                setSelectedObligation(null)
                setObrLineItems([])
                setTotalAmount(0)
                setFormData({
                    jevDate: new Date().toISOString().split('T')[0],
                    debitAmount: '0.00',
                    creditAmount: '0.00',
                    comments: '',
                })
                fetchApprovedObligations()
            } else {
                setFailedModalContent({ title: 'Save Failed', message: result.message || 'Failed to create Journal Entry Voucher.', })
                setShowFailedModal(true)
            }
        } catch (error) {
            console.error('Error saving JEV:', error)
            setFailedModalContent({ title: 'System Error', message: 'An error occurred while saving the Journal Entry Voucher.', })
            setShowFailedModal(true)
        }
    }

    return (
        <>
            <div className="row g-3 mb-3 px-3">
                <div className="col-lg-12">
                    <div className="unified-transaction-card shadow-main h-100">
                        <div className="jev-header-area">
                            <h2 className="unified-title">Journal Entry Voucher</h2>

                            <p className="jev-subtitle">
                                <i className="bi bi-journal-text me-2"></i>
                                Record, allocate, and balance obligation transactions into journal entries
                            </p>
                        </div>

                        <div className="unified-card-body p-4 pt-0">
                            <div className="add-obligation-wrapper">
                                <button
                                    className="add-obligation-btn"
                                    onClick={() => {
                                        if (!canCreateJev) return
                                        setShowObligationsModal(true)
                                    }}
                                    disabled={!canCreateJev}
                                >
                                    <span className="icon">+</span>
                                    <span>Add Obligation</span>
                                </button>
                            </div>

                            {selectedObligation && (
                                <div className="obr-details-section mb-4 p-3 border rounded">
                                    <div className="d-flex justify-content-between align-items-center mb-3">
                                        <h6 className="mb-0">Obligation Request Details</h6>
                                        <div className="obr-number-badge">
                                            <i className="bi bi-hash"></i>
                                            {selectedObligation.obr_id}
                                        </div>
                                    </div>

                                    <div className="row g-3 mb-2">
                                        <div className="col-md-4">
                                            <label className="text-muted small">Department</label>
                                            <div className="fw-semibold">{selectedObligation.dept_name}</div>
                                        </div>

                                        <div className="col-md-4">
                                            <label className="text-muted small">Fund</label>
                                            <div className="fw-semibold">{selectedObligation.fund_name}</div>
                                        </div>

                                        <div className="col-md-4">
                                            <label className="text-muted small">Address</label>
                                            <div className="fw-semibold">{selectedObligation.address || 'N/A'}</div>
                                        </div>
                                    </div>

                                    <div className="row g-3 mb-3">
                                        <div className="col-md-4">
                                            <label className="text-muted small">MFO/PAP Code</label>
                                            <div className="fw-semibold">{selectedObligation.mfo_pap}</div>
                                        </div>

                                        <div className="col-md-4">
                                            <label className="text-muted small">Total Obligation</label>
                                            <div className="amount-value">
                                                ₱{formatMoney(selectedObligation.amount)}
                                            </div>
                                        </div>

                                        <div className="col-md-4 text-end">
                                            <div className="text-muted small text-danger fw-bold mb-1">
                                                Remaining Balance
                                            </div>

                                            <div className="fw-bold text-danger fs-4">
                                                ₱{formatMoney(selectedObligation.remaining_balance ?? selectedObligation.amount)}
                                            </div>
                                        </div>
                                    </div>

                                    {obrLineItems.length > 0 && (
                                        <table className="table table-bordered table-sm">
                                            <thead>
                                                <tr>
                                                    <th>Particulars</th>
                                                    <th>UACS</th>
                                                    <th className="text-end">Amount</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {obrLineItems.map((item, i) => (
                                                    <tr key={i}>
                                                        <td>{item.particulars}</td>
                                                        <td>{item.uacs_code}</td>
                                                        <td className="text-end">₱{formatMoney(item.amount)}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    )}
                                </div>
                            )}

                            <form className="unified-form mt-4">
                                {selectedObligation && (
                                    <>
                                        <div className="jev-layout">

                                            <div className="jev-left">

                                                <div className="form-group-modern compact mb-2">
                                                    <label className="form-label-modern">JEV Date</label>
                                                    <input
                                                        type="date"
                                                        name="jevDate"
                                                        className="form-control"
                                                        value={formData.jevDate}
                                                        onChange={(e) => setFormData({ ...formData, jevDate: e.target.value })}
                                                    />
                                                </div>

                                                <div className="row g-2">

                                                    <div className="col-12">
                                                        <div className="form-group-modern">
                                                            <label className="form-label-modern">Debit Amount</label>
                                                            <input
                                                                type="number"
                                                                name="debitAmount"
                                                                className="form-control"
                                                                placeholder="0.00"
                                                                value={formData.debitAmount}
                                                                onChange={(e) => {
                                                                    const value = parseFloat(e.target.value) || 0
                                                                    const remaining = totalAmount - (parseFloat(formData.creditAmount) || 0)
                                                                    if (value <= remaining) {
                                                                        setFormData({ ...formData, debitAmount: e.target.value })
                                                                    }
                                                                }}
                                                                step="0.01"
                                                                min="0"
                                                                max={totalAmount - (parseFloat(formData.creditAmount) || 0)}
                                                            />
                                                            <small className="text-muted">
                                                                Available: ₱{(totalAmount - (parseFloat(formData.creditAmount) || 0))
                                                                    .toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                            </small>
                                                        </div>
                                                    </div>

                                                    <div className="col-12">
                                                        <div className="form-group-modern">
                                                            <label className="form-label-modern">Credit Amount</label>
                                                            <input
                                                                type="number"
                                                                name="creditAmount"
                                                                className="form-control"
                                                                placeholder="0.00"
                                                                value={formData.creditAmount}
                                                                onChange={(e) => {
                                                                    const value = parseFloat(e.target.value) || 0
                                                                    const remaining = totalAmount - (parseFloat(formData.debitAmount) || 0)
                                                                    if (value <= remaining) {
                                                                        setFormData({ ...formData, creditAmount: e.target.value })
                                                                    }
                                                                }}
                                                                step="0.01"
                                                                min="0"
                                                                max={totalAmount - (parseFloat(formData.debitAmount) || 0)}
                                                            />
                                                            <small className="text-muted">
                                                                Available: ₱{(totalAmount - (parseFloat(formData.debitAmount) || 0))
                                                                    .toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                            </small>
                                                        </div>
                                                    </div>

                                                </div>

                                            </div>

                                            <div className="jev-right">

                                                <div className="alert alert-light border mb-3">

                                                    <div className="d-flex justify-content-between align-items-center mb-2">
                                                        <span className="text-muted small">Total Amount from OBR:</span>
                                                        <strong className="text-success">₱{formatMoney(totalAmount)}</strong>
                                                    </div>

                                                    <div className="d-flex justify-content-between align-items-center">
                                                        <span className="text-muted small">Remaining to Allocate:</span>
                                                        <strong
                                                            className={`${totalAmount - (parseFloat(formData.debitAmount) || 0) - (parseFloat(formData.creditAmount) || 0) < 0
                                                                ? 'text-danger'
                                                                : 'text-primary'
                                                                }`}
                                                        >
                                                            ₱{(totalAmount - (parseFloat(formData.debitAmount) || 0) - (parseFloat(formData.creditAmount) || 0))
                                                                .toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                            <span className="ms-2 badge bg-secondary">
                                                                {(((totalAmount - (parseFloat(formData.debitAmount) || 0) - (parseFloat(formData.creditAmount) || 0)) / totalAmount) * 100).toFixed(1)}%
                                                            </span>
                                                        </strong>
                                                    </div>
                                                </div>

                                                <div className="alert alert-light border mb-0">
                                                    <div className="small text-muted mb-2">Debit / Credit Computation:</div>

                                                    <div className="d-flex justify-content-between">
                                                        <span>Debit:</span>
                                                        <strong className="text-success">
                                                            ₱{(parseFloat(formData.debitAmount) || 0)
                                                                .toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                        </strong>
                                                    </div>

                                                    <div className="d-flex justify-content-between">
                                                        <span>Credit:</span>
                                                        <strong className="text-primary">
                                                            ₱{(parseFloat(formData.creditAmount) || 0)
                                                                .toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                        </strong>
                                                    </div>

                                                    <div className="d-flex justify-content-between mt-2 pt-2 border-top">
                                                        <span>Difference:</span>
                                                        <div>
                                                            <strong
                                                                className={`${(parseFloat(formData.debitAmount) || 0) === (parseFloat(formData.creditAmount) || 0)
                                                                    ? 'text-success'
                                                                    : 'text-danger'
                                                                    }`}
                                                            >
                                                                ₱{Math.abs(
                                                                    (parseFloat(formData.debitAmount) || 0) -
                                                                    (parseFloat(formData.creditAmount) || 0)
                                                                ).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                            </strong>

                                                            <span
                                                                className={`ms-2 badge ${(parseFloat(formData.debitAmount) || 0) === (parseFloat(formData.creditAmount) || 0)
                                                                    ? 'bg-success'
                                                                    : 'bg-danger'
                                                                    }`}
                                                            >
                                                                {(parseFloat(formData.debitAmount) || 0) === (parseFloat(formData.creditAmount) || 0)
                                                                    ? 'Balanced'
                                                                    : 'Not Balanced'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                            </div>

                                        </div>

                                        {parseFloat(formData.debitAmount) + parseFloat(formData.creditAmount) > totalAmount && (
                                            <div className="alert alert-danger mb-3">
                                                <small>Total debit and credit amounts cannot exceed ₱{totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</small>
                                            </div>
                                        )}
                                    </>
                                )}

                                {selectedObligation && (
                                    <div className="form-group-modern mb-3">
                                        <label className="form-label-modern"> Comments / Remarks <span className="text-danger">*</span> </label>
                                        <textarea
                                            name="comments"
                                            className="form-control"
                                            rows={4}
                                            placeholder="Enter any comments or remarks for this journal entry..."
                                            value={formData.comments}
                                            onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
                                        />
                                    </div>
                                )}

                                {selectedObligation && (
                                    <div className="form-actions">
                                        <button type="button" className="btn btn-outline-primary">
                                            Save to Draft
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-primary"
                                            onClick={handleSave}
                                            disabled={
                                                !selectedObligation ||
                                                parseFloat(formData.debitAmount) + parseFloat(formData.creditAmount) > totalAmount ||
                                                !canCreateJev
                                            }
                                        >
                                            Save
                                        </button>
                                    </div>
                                )}
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            {showObligationsModal && (
                <div className="jev-modal-backdrop" onClick={() => setShowObligationsModal(false)}>
                    <div className="jev-modal-box modern-obligation-modal" onClick={(e) => e.stopPropagation()}>

                        <div className="modal-header-modern">
                            <div>
                                <div className="modal-title">Select Approved Obligation</div>
                                <div className="modal-subtitle">Choose an obligation to generate JEV</div>
                            </div>

                            <button className="btn-close-modern" onClick={() => setShowObligationsModal(false)}>
                                ✕
                            </button>
                        </div>

                        <div className="modal-body-modern">

                            <div className="search-modern mb-3">
                                <input
                                    className="form-control"
                                    placeholder="Search OBR ID, payee, department..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>

                            <div className="obligation-list-modern">
                                {filteredObligations.map((obl) => (
                                    <div key={obl.obr_id} className="obligation-card-modern">

                                        <div className="obr-main">
                                            <div className="obr-id">{obl.obr_id}</div>
                                            <div className="obr-dept">{obl.dept_name}</div>
                                            <div className="obr-payee">{obl.payee}</div>
                                        </div>

                                        <div className="obr-right">
                                            <div className="obr-balance">
                                                ₱{Number(obl.remaining_balance ?? obl.amount).toLocaleString()}
                                            </div>

                                            <button
                                                className="btn btn-primary btn-sm"
                                                onClick={() => handleSelectObligation(obl)}
                                            >
                                                Select
                                            </button>
                                        </div>

                                    </div>
                                ))}
                            </div>

                        </div>
                    </div>
                </div>
            )}

            <SuccessModal isOpen={showSuccessModal} onClose={() => setShowSuccessModal(false)} title="Success" message={successMessage} />
            <FailedModal isOpen={showFailedModal} onClose={() => setShowFailedModal(false)} title={failedModalContent.title} message={failedModalContent.message} />
        </>
    )
}

export default Content
