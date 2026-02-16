import React, { useState, useEffect } from 'react'
import { parseUacsExcel, parseFundClusterExcel, parseProgramProjectExcel } from '../../utils/excelParser'
import type { UacsOption, FundClusterOption, ProgramProjectOption } from '../../utils/excelParser'
import uacsFile from '../../assets/List of Sub-Object Code - 20260208.xlsx'
import fundClusterFile from '../../assets/List of Fund Cluster - 20260208.xlsx'
import programProjectFile from '../../assets/List of Program_Project - 20260208.xlsx'

interface Liability {
    line_id: number
    jev_id: string
    obr_id: string
    jev_date: string
    payee: string
    purpose: string
    dept_name: string
    debit: number
    credit: number
    credit_status: boolean
    // Expanded details
    jev_comments?: string
    address?: string
    fund_cluster_code?: string
    mfo_pap?: string
    procurement_type?: string
    obr_amount?: number
    fund_name?: string
}

interface ObrLineItem {
    particulars: string
    uacs_code: string
    description?: string
    quantity?: number
    amount: number
}

function Content() {
    const [liabilities, setLiabilities] = useState<Liability[]>([])
    const [loading, setLoading] = useState(true)
    const [selectedLiability, setSelectedLiability] = useState<Liability | null>(null)
    const [obrLineItems, setObrLineItems] = useState<ObrLineItem[]>([])

    const [uacsOptions, setUacsOptions] = useState<UacsOption[]>([])
    const [fundClusterOptions, setFundClusterOptions] = useState<FundClusterOption[]>([])
    const [programProjectOptions, setProgramProjectOptions] = useState<ProgramProjectOption[]>([])
    const [funds, setFunds] = useState<any[]>([])
    const [departments, setDepartments] = useState<any[]>([])
    const [selectedFundId, setSelectedFundId] = useState('')
    const [selectedDeptId, setSelectedDeptId] = useState('')
    const [showConfirmModal, setShowConfirmModal] = useState(false)
    const [liabilityToPay, setLiabilityToPay] = useState<number | null>(null)
    const [showSuccessModal, setShowSuccessModal] = useState(false)
    const [successMessage, setSuccessMessage] = useState('')
    const [hideDetailsWhileConfirm, setHideDetailsWhileConfirm] = useState(false)

    const loadExcelData = async () => {
        const uacsData = await parseUacsExcel(uacsFile)
        const fundClusterData = await parseFundClusterExcel(fundClusterFile)
        const programProjectData = await parseProgramProjectExcel(programProjectFile)
        setUacsOptions(uacsData)
        setFundClusterOptions(fundClusterData)
        setProgramProjectOptions(programProjectData)
    }

    const getFundClusterDescription = (code: string) => {
        const option = fundClusterOptions.find((opt) => opt.value === code)
        return option ? option.label : code
    }

    const getProgramProjectDescription = (code: string) => {
        const option = programProjectOptions.find((opt) => opt.value === code)
        return option ? option.label : code
    }

    const getUacsDescription = (code: string) => {
        const option = uacsOptions.find((opt) => opt.value === code)
        return option ? option.label : code
    }

    const fetchObrParticulars = async (obrId: string) => {
        try {
            const response = await fetch(`http://localhost:3001/api/obligations/${obrId}`)
            const data = await response.json()
            if (data && data.lineItems) {
                setObrLineItems(data.lineItems)
            }
        } catch (error) {
            console.error('Error fetching OBR particulars:', error)
        }
    }

    const handleViewDetails = (lib: Liability) => {
        setSelectedLiability(lib)
        setObrLineItems([])
        fetchObrParticulars(lib.obr_id)
    }

    const fetchLiabilities = async () => {
        try {
            const response = await fetch('http://localhost:3001/api/jev/liabilities/active')
            const data = await response.json()
            setLiabilities(data)
        } catch (error) {
            console.error('Error fetching liabilities:', error)
        } finally {
            setLoading(false)
        }
    }

    const fetchFunds = async () => {
        try {
            const response = await fetch('http://localhost:3001/api/funds')
            const data = await response.json()
            setFunds(data)
        } catch (error) {
            console.error('Error fetching funds:', error)
        }
    }

    const fetchDepartments = async () => {
        try {
            const params = new URLSearchParams()
            if (selectedFundId) params.append('fundId', selectedFundId)

            const response = await fetch(`http://localhost:3001/api/budget-monitoring/departments-by-fund?${params}`)
            const data = await response.json()
            setDepartments(data)
        } catch (error) {
            console.error('Error fetching departments:', error)
        }
    }

    const handlePayLiability = async () => {
        if (!liabilityToPay) return

        try {
            const response = await fetch(
                `http://localhost:3001/api/jev/liabilities/settle/${liabilityToPay}`,
                { method: 'PUT' }
            )

            const result = await response.json()

            if (result.success) {
                setSuccessMessage('Liability successfully marked as paid.')
                setShowSuccessModal(true)
                setSelectedLiability(null)
                setHideDetailsWhileConfirm(false)
                fetchLiabilities()
            } else {
                alert(result.message || 'Failed to update status')
            }
        } catch (error) {
            console.error('Error settling liability:', error)
            alert('An error occurred')
        } finally {
            setShowConfirmModal(false)
            setLiabilityToPay(null)
        }
    }

    useEffect(() => {
        fetchLiabilities()
        loadExcelData()
        fetchFunds()
        fetchDepartments()
    }, [])

    useEffect(() => {
        fetchDepartments()
        setSelectedDeptId('')
    }, [selectedFundId])

    const filteredLiabilities = liabilities.filter(lib => {
        const fundMatch = selectedFundId
            ? lib.fund_name === funds.find(f => String(f.fund_id) === selectedFundId)?.fund_name
            : true

        const deptMatch = selectedDeptId
            ? lib.dept_name === departments.find(d => d.dept_id === selectedDeptId)?.dept_name
            : true

        return fundMatch && deptMatch
    })

    return (
        <div className="budget-monitoring p-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h4 className="fw-bold mb-0 text-dark">Active Liabilities</h4>
                    <p className="text-muted small mb-0">List of unpaid credit entries from Journal Entry Vouchers</p>
                </div>
                <div className="d-flex align-items-center gap-3">
                    <div className="badge-tab px-3 py-2 rounded-pill shadow-sm">Total Unpaid: ₱{liabilities.reduce((sum, l) => sum + Number(l.credit), 0).toLocaleString()}</div>
                </div>
            </div>

            <div className="d-flex align-items-end gap-3 mb-3 flex-wrap px-4">

                <div className="filter-group">
                    <label className="filter-label">
                        <i className="bi bi-wallet2 me-1"></i> Fund
                    </label>
                    <select
                        className="filter-select"
                        value={selectedFundId}
                        onChange={(e) => setSelectedFundId(e.target.value)}
                    >
                        <option value="">All Funds</option>
                        {funds.map((fund) => (
                            <option key={fund.fund_id} value={fund.fund_id}>
                                {fund.fund_name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="filter-group">
                    <label className="filter-label">
                        <i className="bi bi-building me-1"></i> Department
                    </label>
                    <select
                        className="filter-select"
                        value={selectedDeptId}
                        onChange={(e) => setSelectedDeptId(e.target.value)}
                    >
                        <option value="">All Departments</option>
                        {departments.map((dept) => (
                            <option key={dept.dept_id} value={dept.dept_id}>
                                {dept.dept_name}
                            </option>
                        ))}
                    </select>
                </div>

            </div>

            <div className="approval-queue shadow-main">
                <div className="table-responsive">
                    <table className="table align-middle mb-0">
                        <thead className="table-header-green">
                            <tr>
                                <th className="px-4">JEV ID / Date</th>
                                <th>Payee / Department</th>
                                <th>Reference OBR</th>
                                <th>Purpose</th>
                                <th className="text-end px-4">Credit Amount</th>
                                <th className="text-center px-4">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="text-center py-5">
                                        <div className="spinner-border spinner-border-sm text-primary me-2"></div>
                                        <span className="text-muted">Loading liabilities...</span>
                                    </td>
                                </tr>
                            ) : filteredLiabilities.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="text-center py-5 text-muted">
                                        No active liabilities found.
                                    </td>
                                </tr>
                            ) : (
                                filteredLiabilities.map((lib) => (
                                    <tr key={lib.line_id}>
                                        <td className="px-4">
                                            <div className="fw-semibold text-dark">{lib.jev_id}</div>
                                            <div className="text-muted small" style={{ fontSize: '11px' }}>
                                                {new Date(lib.jev_date).toLocaleDateString()}
                                            </div>
                                        </td>
                                        <td>
                                            <div className="fw-medium text-dark">{lib.payee}</div>
                                            <div className="text-muted small" style={{ fontSize: '11px' }}>
                                                {lib.dept_name}
                                            </div>
                                        </td>
                                        <td>
                                            <span className="type-badge">{lib.obr_id}</span>
                                        </td>
                                        <td>
                                            <div className="text-truncate fw-normal text-muted" style={{ maxWidth: '250px' }} title={lib.purpose}>
                                                {lib.purpose}
                                            </div>
                                        </td>
                                        <td className="text-end px-4 fw-semibold text-danger">₱{Number(lib.credit).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                        <td className="text-center px-4">
                                            <button className="btn btn-sm edit-btn px-3" title="View Details" onClick={() => handleViewDetails(lib)}>
                                                <i className="bi bi-eye me-0"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {selectedLiability && !hideDetailsWhileConfirm && (
                <div className="modal fade show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-lg modal-dialog-centered">
                        <div className="modal-content border-0 shadow-lg rounded-4">
                            <div className="modal-header border-bottom-0 pb-0">
                                <h5 className="modal-title fw-bold">Liability Details</h5>
                                <button type="button" className="btn-close" onClick={() => setSelectedLiability(null)}></button>
                            </div>
                            <div className="modal-body p-4">
                                <div className="row g-4">
                                    {/* OBR Section */}
                                    <div className="col-12">
                                        <div className="p-3 bg-light rounded-3">
                                            <h6 className="fw-bold text-success mb-3">
                                                <i className="bi bi-file-earmark-text me-2"></i>Obligation Request Info
                                            </h6>
                                            <div className="row g-3">
                                                <div className="col-md-4">
                                                    <label className="text-muted small d-block">OBR Number</label>
                                                    <span className="fw-bold">{selectedLiability.obr_id}</span>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="text-muted small d-block">Payee</label>
                                                    <span>{selectedLiability.payee}</span>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="text-muted small d-block">Department</label>
                                                    <span>{selectedLiability.dept_name}</span>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="text-muted small d-block">Fund Cluster</label>
                                                    <span className="fw-medium text-dark">{getFundClusterDescription(selectedLiability.fund_cluster_code!)}</span>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="text-muted small d-block">MFO/PAP</label>
                                                    <span className="fw-medium text-dark">{getProgramProjectDescription(selectedLiability.mfo_pap!)}</span>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="text-muted small d-block">Total OBR Amount</label>
                                                    <span className="fw-bold">₱{Number(selectedLiability.obr_amount).toLocaleString()}</span>
                                                </div>
                                                <div className="col-12">
                                                    <label className="text-muted small d-block">Purpose</label>
                                                    <span>{selectedLiability.purpose}</span>
                                                </div>
                                            </div>

                                            {/* OBR Particulars Table */}
                                            <div className="mt-4">
                                                <h6 className="fw-bold small text-muted mb-2">OBR Particulars</h6>
                                                <div className="table-responsive border rounded-3 bg-white">
                                                    <table className="table table-sm table-bordered mb-0">
                                                        <thead className="table-light">
                                                            <tr>
                                                                <th className="small">Particulars</th>
                                                                <th className="small">UACS Code</th>
                                                                <th className="small text-end">Amount</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {obrLineItems.length > 0 ? (
                                                                obrLineItems.map((item, idx) => (
                                                                    <tr key={idx}>
                                                                        <td className="small">{item.particulars}</td>
                                                                        <td className="small">{getUacsDescription(item.uacs_code)}</td>
                                                                        <td className="small text-end">₱{Number(item.amount).toLocaleString()}</td>
                                                                    </tr>
                                                                ))
                                                            ) : (
                                                                <tr>
                                                                    <td colSpan={3} className="text-center py-2 small text-muted">
                                                                        Loading particulars...
                                                                    </td>
                                                                </tr>
                                                            )}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* JEV Section */}
                                    <div className="col-12">
                                        <div className="p-3 border rounded-3">
                                            <h6 className="fw-bold text-success mb-3">
                                                <i className="bi bi-journal-text me-2"></i>Journal Entry Voucher Details
                                            </h6>
                                            <div className="row g-3">
                                                <div className="col-md-4">
                                                    <label className="text-muted small d-block">JEV Number</label>
                                                    <span className="fw-bold">{selectedLiability.jev_id}</span>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="text-muted small d-block">Date Created</label>
                                                    <span>{new Date(selectedLiability.jev_date).toLocaleDateString()}</span>
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="text-muted small d-block">Liability Amount</label>
                                                    <span className="fw-bold text-danger">₱{Number(selectedLiability.credit).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                                </div>
                                                <div className="col-12">
                                                    <label className="text-muted small d-block">JEV Comments</label>
                                                    <span className="fst-italic">{selectedLiability.jev_comments || 'No comments'}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer border-top-0 pt-0">
                                <button className="btn btn-outline-primary" onClick={() => setSelectedLiability(null)}>
                                    Close
                                </button>
                                <button
                                    className="btn btn-primary"
                                    onClick={() => {
                                        setLiabilityToPay(selectedLiability.line_id)
                                        setHideDetailsWhileConfirm(true)
                                        setShowConfirmModal(true)
                                    }}
                                >
                                    Mark as Paid
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            <ConfirmModal
                isOpen={showConfirmModal}
                onClose={() => {
                    setShowConfirmModal(false)
                    setHideDetailsWhileConfirm(false)
                }}
                onConfirm={handlePayLiability}
                title="Confirm Payment"
                message="Are you sure you want to mark this liability as paid?"
            />

            <SuccessModal
                isOpen={showSuccessModal}
                onClose={() => setShowSuccessModal(false)}
                title="Payment Successful"
                message={successMessage}
            />
        </div>
    )
}

interface ConfirmModalProps {
    isOpen: boolean
    onClose: () => void
    onConfirm: () => void
    title: string
    message: string
}

function ConfirmModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
}: ConfirmModalProps) {
    if (!isOpen) return null



    return (
        <>
            <div className="modal-backdrop fade show" onClick={onClose}></div>

            <div className="modal fade show d-block" tabIndex={-1}>
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content">
                        <div className="modal-header border-0">
                            <h5 className="modal-title">{title}</h5>
                            <button type="button" className="btn-close" onClick={onClose}></button>
                        </div>

                        <div className="modal-body text-center py-4">
                            <div className="mb-3">
                                <i
                                    className="bi bi-exclamation-circle-fill text-warning"
                                    style={{ fontSize: '3rem' }}
                                ></i>
                            </div>
                            <p className="mb-0">{message}</p>
                        </div>

                        <div className="modal-footer border-0">
                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={onClose}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={onConfirm}
                            >
                                Confirm
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

interface SuccessModalProps {
    isOpen: boolean
    onClose: () => void
    title: string
    message: string
}

function SuccessModal({
    isOpen,
    onClose,
    title,
    message,
}: SuccessModalProps) {
    if (!isOpen) return null

    return (
        <>
            <div className="modal-backdrop fade show" onClick={onClose}></div>

            <div className="modal fade show d-block" tabIndex={-1}>
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content">
                        <div className="modal-header border-0">
                            <h5 className="modal-title text-success">{title}</h5>
                            <button type="button" className="btn-close" onClick={onClose}></button>
                        </div>

                        <div className="modal-body text-center py-4">
                            <div className="mb-3">
                                <i
                                    className="bi bi-check-circle-fill text-success"
                                    style={{ fontSize: '3rem' }}
                                ></i>
                            </div>
                            <p className="mb-0">{message}</p>
                        </div>

                        <div className="modal-footer border-0">
                            <button
                                type="button"
                                className="btn btn-success"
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






export default Content
