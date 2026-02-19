import { useState, useEffect } from 'react'
import SuccessModal from '../../components/SuccessModal'
import { getCurrentUserActionPermissions } from '../../config/routeAccess'
import { API_BASE_URL } from '../../config/api'

type AssetItem = {
    asset_id: string
    jev_id: string
    serialno: string
    asset_name: string
    description?: string
    location: string
    custodian: string
    acquisition_cost: number | string
    acquisition_date: number | string
    useful_life: number
    depreciation_id: number
    salvage_value?: number | string
    fund_name?: string

    jev_date?: string
    jev_status?: number
    obr_id?: string
    supplier?: string
    procurement_type?: string
    purpose?: string
    obr_amount?: number | string
    obr_status?: number
}

type RegistrationRow = {
    serialno: string
    asset_name: string
    description: string
    location: string
    custodian: string
    acquisition_cost: string
    acquisition_date: string
    useful_life: string
    salvage_value: string
}

type ProcurementJev = {
    obr_id: string
    payee: string
    procurement_type: string
    purpose: string
    total_amount: number | string
    jev_id: string
    jev_date: string
    address?: string
}

export default function AssetRegistry() {
    const permissions = getCurrentUserActionPermissions()
    const canRegisterAssets = permissions?.assetRegistry?.canRegister ?? false
    const [selectedAsset, setSelectedAsset] = useState<AssetItem | null>(null)
    const [showModal, setShowModal] = useState(false)
    const [showRegisterModal, setShowRegisterModal] = useState(false)
    const [showSuccessModal, setShowSuccessModal] = useState(false)
    const [showErrorModal, setShowErrorModal] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')

    const [successMessage, setSuccessMessage] = useState('')
    const [isRegistering, setIsRegistering] = useState(false)
    const [procurementJevs, setProcurementJevs] = useState<ProcurementJev[]>([])
    const [assets, setAssets] = useState<AssetItem[]>([])
    const [loadingAssets, setLoadingAssets] = useState(false)

    const [funds, setFunds] = useState<any[]>([])
    const [departments, setDepartments] = useState<any[]>([])
    const [selectedFundId, setSelectedFundId] = useState('')
    const [selectedDeptId, setSelectedDeptId] = useState('')

    const [selectedObrId, setSelectedObrId] = useState('')
    const [loadingParticulars, setLoadingParticulars] = useState(false)
    const [registrationRows, setRegistrationRows] = useState<RegistrationRow[]>([])
    const [obrSearchTerm, setObrSearchTerm] = useState('')
    const [showObrDropdown, setShowObrDropdown] = useState(false)

    const generateSerialNumber = (index: number) => {
        const year = new Date().getFullYear()
        const padded = String(index + 1).padStart(4, '0')
        return `AST-${year}-${padded}`
    }

    useEffect(() => {
        console.log('API_BASE_URL:', API_BASE_URL)
        fetchEligibleObrs()
        fetchAssets()
        fetchFunds()
        fetchDepartments()
    }, [])

    useEffect(() => {
        fetchDepartments()
        setSelectedDeptId('')
    }, [selectedFundId])

    useEffect(() => {
        fetchAssets()
    }, [selectedFundId, selectedDeptId])

    const fetchEligibleObrs = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/assets/eligible-obrs`)
            const data = await response.json()
            setProcurementJevs(data)
        } catch (error) {
            console.error('Error fetching procurement OBRs:', error)
        }
    }

    const fetchAssets = async () => {
        setLoadingAssets(true)
        try {
            const params = new URLSearchParams()
            if (selectedFundId) params.append('fundId', selectedFundId)
            if (selectedDeptId) params.append('deptId', selectedDeptId)

            const response = await fetch(`${API_BASE_URL}/assets?${params.toString()}`)
            const data = await response.json()
            setAssets(data)
        } catch (error) {
            console.error('Error fetching assets:', error)
            setAssets([])
        } finally {
            setLoadingAssets(false)
        }
    }

    const fetchFunds = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/funds`)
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

            const response = await fetch(`${API_BASE_URL}/budget-monitoring/departments-by-fund?${params.toString()}`)
            const data = await response.json()
            setDepartments(data)
        } catch (error) {
            console.error('Error fetching departments:', error)
        }
    }

    const updateRow = (index: number, field: keyof RegistrationRow, value: string) => {
        const updated = [...registrationRows]
        updated[index] = { ...updated[index], [field]: value }
        setRegistrationRows(updated)
    }

    const handleObrSelection = async (obrId: string) => {
        setSelectedObrId(obrId)
        if (!obrId) {
            setRegistrationRows([])
            return
        }

        setLoadingParticulars(true)
        try {
            const response = await fetch(`${API_BASE_URL}/assets/obr-particulars/${obrId}`)
            const particulars = await response.json()

            const obr = procurementJevs.find((o) => o.obr_id === obrId)

            const rows: RegistrationRow[] = []

            particulars.forEach((p: any) => {
                const qty = Math.max(1, Number(p.quantity) || 1)
                const unitCost = Number(p.amount || 0) / qty

                for (let i = 0; i < qty; i++) {
                    rows.push({
                        serialno: '',
                        asset_name: p.particulars || '',
                        description: p.description || '',
                        location: obr?.address || '',
                        custodian: p.custodian || '',
                        acquisition_cost: String(unitCost),
                        acquisition_date: obr ? new Date(obr.jev_date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
                        useful_life: '5',
                        salvage_value: String(unitCost * 0.1),
                    })
                }
            })

            setRegistrationRows(rows)
        } catch (error) {
            console.error('Error fetching particulars:', error)
            alert('Error loading items from OBR')
        } finally {
            setLoadingParticulars(false)
        }
    }

    const showError = (message: string) => {
        setErrorMessage(message)
        setShowRegisterModal(false)
        setShowErrorModal(true)
    }

    const validateRows = () => {
        if (!selectedObrId) {
            showError('Please select an approved OBR before proceeding with asset registration.')
            return false
        }

        if (registrationRows.length === 0) {
            showError('No asset particulars found under the selected OBR.')
            return false
        }

        for (let i = 0; i < registrationRows.length; i++) {
            const row = registrationRows[i]
            const serialPreview = generateSerialNumber(i)

            if (!row.location.trim()) {
                showError(`Serial No. ${serialPreview} is missing location.`)
                return false
            }

            if (!row.custodian.trim()) {
                showError(`Serial No. ${serialPreview} has no assigned custodian.`)
                return false
            }

            if (!row.salvage_value || Number(row.salvage_value) < 0) {
                showError(`Serial No. ${serialPreview} contains invalid salvage value.`)
                return false
            }

            if (!row.useful_life || Number(row.useful_life) <= 0) {
                showError(`Serial No. ${serialPreview} has invalid useful life.`)
                return false
            }
        }

        return true
    }

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!validateRows()) return
        if (!canRegisterAssets) {
            alert('You do not have permission to register assets.')
            return
        }
        if (!selectedObrId) {
            alert('Please select an OBR first')
            return
        }

        const selectedObr = procurementJevs.find((o) => o.obr_id === selectedObrId)
        if (!selectedObr) {
            alert('Selected OBR not found')
            return
        }

        try {
            setIsRegistering(true)
            const formattedAssets = registrationRows.map((row, index) => ({
                ...row,
                serialno: generateSerialNumber(index),
                acquisition_cost: Number(row.acquisition_cost),
                acquisition_date: new Date(row.acquisition_date).getTime(),
                useful_life: Number(row.useful_life),
                salvage_value: Number(row.salvage_value),
            }))

            const response = await fetch(`${API_BASE_URL}/assets/register-bulk`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    jev_id: selectedObr.jev_id,
                    assets: formattedAssets,
                }),
            })

            const data = await response.json()
            if (data.success) {
                setSuccessMessage(`${data.assets.length} assets registered successfully`)
                setShowSuccessModal(true)
                setShowRegisterModal(false)
                setRegistrationRows([])
                setSelectedObrId('')
                setObrSearchTerm('')
                setShowObrDropdown(false)
                fetchAssets()
                fetchEligibleObrs()
            } else {
                alert('Error registering assets: ' + data.error)
            }
        } catch (error) {
            console.error('Error registering assets:', error)
            alert('Error registering assets')
        } finally {
            setIsRegistering(false)
        }
    }

    function parseDate(dateVal: string | number) {
        if (!dateVal) return new Date()
        const num = Number(dateVal)
        return isNaN(num) ? new Date(dateVal) : new Date(num)
    }

    function computeDepreciation(asset: AssetItem) {
        const cost = Number(asset.acquisition_cost)
        const usefulLife = Number(asset.useful_life)
        const salvageValue = asset.salvage_value !== undefined ? Number(asset.salvage_value) : cost * 0.1

        const depreciableAmount = cost - salvageValue
        const annualDepreciation = depreciableAmount / usefulLife

        const acquisitionYear = parseDate(asset.acquisition_date).getFullYear()
        const currentYear = new Date().getFullYear()
        const yearsUsed = Math.max(0, currentYear - acquisitionYear)

        const accumulatedDepreciation = Math.min(annualDepreciation * yearsUsed, depreciableAmount)
        const bookValue = cost - accumulatedDepreciation

        return {
            cost,
            salvageValue,
            depreciableAmount,
            annualDepreciation,
            accumulatedDepreciation,
            bookValue,
            yearsUsed,
        }
    }

    const filteredObrs = procurementJevs.filter((obr) => obr.obr_id.toLowerCase().includes(obrSearchTerm.toLowerCase()) || obr.payee.toLowerCase().includes(obrSearchTerm.toLowerCase()))

    return (
        <div className="page-surface p-4">
            <div className="budget-monitoring p-4 shadow-main">
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <div>
                        <h5 className="mb-0 fw-bold">Asset Registry</h5>
                        <small className="text-muted">Manage Company-owned Assets and Details</small>
                    </div>
                    <button
                        className="btn btn-primary"
                        onClick={() => {
                            if (!canRegisterAssets) return
                            setShowRegisterModal(true)
                        }}
                        disabled={!canRegisterAssets}
                    >
                        Register New Asset
                    </button>
                </div>

                <div className="d-flex align-items-end gap-3 mb-3 flex-wrap">
                    <div className="filter-group">
                        <label className="filter-label">
                            <i className="bi bi-wallet2"></i>
                            Fund
                        </label>
                        <select className="form-control filter-select" value={selectedFundId} onChange={(e) => setSelectedFundId(e.target.value)}>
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
                            <i className="bi bi-building"></i>
                            Department
                        </label>
                        <select className="form-control filter-select" value={selectedDeptId} onChange={(e) => setSelectedDeptId(e.target.value)}>
                            <option value="">All Departments</option>
                            {departments.map((dept) => (
                                <option key={dept.dept_id} value={dept.dept_id}>
                                    {dept.dept_name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="table-responsive">
                    <table className="table align-middle">
                        <thead className="table-header-green">
                            <tr>
                                <th>Asset ID</th>
                                <th>Particulars</th>
                                <th>Description</th>
                                <th>Serial No.</th>
                                <th>Location</th>
                                <th>Custodian</th>
                                <th className="text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loadingAssets ? (
                                <tr>
                                    <td colSpan={6} className="text-center py-4 text-muted">
                                        Loading assets...
                                    </td>
                                </tr>
                            ) : assets.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="text-center py-4 text-muted">
                                        No assets found in the registry.
                                    </td>
                                </tr>
                            ) : (
                                assets.map((asset) => (
                                    <tr key={asset.asset_id}>
                                        <td className="fw-medium">{asset.asset_id}</td>
                                        <td>{asset.asset_name}</td>
                                        <td>{asset.description}</td>
                                        <td className="text-muted">{asset.serialno}</td>
                                        <td className="text-muted">{asset.location}</td>
                                        <td>{asset.custodian}</td>

                                        <td className="text-center">
                                            <button
                                                className="btn btn-sm edit-btn px-3"
                                                title="View Property Card"
                                                onClick={() => {
                                                    setSelectedAsset(asset)
                                                    setShowModal(true)
                                                }}
                                            >
                                                <i className="bi bi-eye me-0"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="d-flex justify-content-end gap-2 mt-3">
                    <button
                        type="button"
                        className="btn-refresh"
                        aria-label="Refresh"
                        onClick={() => {
                            setSelectedAsset(null)
                            fetchAssets()
                        }}
                    >
                        <i className="bi bi-arrow-clockwise"></i>
                    </button>
                </div>
            </div>

            {showRegisterModal && (
                <div
                    className="jev-modal-backdrop"
                    onClick={() => {
                        setShowRegisterModal(false)
                        setRegistrationRows([])
                        setSelectedObrId('')
                        setObrSearchTerm('')
                        setShowObrDropdown(false)
                    }}
                >
                    <div
                        className="jev-modal-box modern-obligation-modal register-modal-enterprise"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* HEADER */}
                        <div className="modal-header-modern">
                            <div>
                                <div className="modal-title">Register New Assets</div>
                                <div className="modal-subtitle text-muted">
                                    Select an OBR and complete asset details for registration
                                </div>
                            </div>

                            <button
                                className="btn-close-modern"
                                onClick={() => {
                                    setShowRegisterModal(false)
                                    setRegistrationRows([])
                                    setSelectedObrId('')
                                    setObrSearchTerm('')
                                    setShowObrDropdown(false)
                                }}
                            >
                                ✕
                            </button>
                        </div>

                        {/* BODY */}
                        <div className="modal-body-modern">

                            {/* SEARCH */}
                            <div className="search-modern mb-3 position-relative">
                                <input
                                    className="form-control pe-5"
                                    placeholder="Search OBR ID or Payee..."
                                    value={
                                        selectedObrId
                                            ? `${selectedObrId} - ${procurementJevs.find((o) => o.obr_id === selectedObrId)?.payee
                                            }`
                                            : obrSearchTerm
                                    }
                                    onFocus={() => setShowObrDropdown(true)}
                                    onChange={(e) => {
                                        if (selectedObrId) {
                                            setSelectedObrId('')
                                            setRegistrationRows([])
                                        }
                                        setObrSearchTerm(e.target.value)
                                        setShowObrDropdown(true)
                                    }}
                                />

                                {(obrSearchTerm || selectedObrId) && (
                                    <button
                                        type="button"
                                        className="btn position-absolute top-50 end-0 translate-middle-y me-2"
                                        onClick={() => {
                                            setObrSearchTerm('')
                                            setSelectedObrId('')
                                            setRegistrationRows([])
                                            setShowObrDropdown(false)
                                        }}
                                        style={{ lineHeight: 1 }}
                                    >
                                        ✕
                                    </button>
                                )}

                                {showObrDropdown && !selectedObrId && (
                                    <div className="dropdown-menu show w-100 shadow-sm overflow-auto">
                                        {filteredObrs.length > 0 ? (
                                            filteredObrs.map((obr) => (
                                                <button
                                                    key={obr.obr_id}
                                                    type="button"
                                                    className="dropdown-item py-2 border-bottom"
                                                    onClick={() => {
                                                        handleObrSelection(obr.obr_id)
                                                        setShowObrDropdown(false)
                                                        setObrSearchTerm('')
                                                    }}
                                                >
                                                    <div className="fw-bold">{obr.obr_id}</div>
                                                    <div className="small text-muted">{obr.payee}</div>
                                                    <div className="small text-success">
                                                        ₱{Number(obr.total_amount).toLocaleString()}
                                                    </div>
                                                </button>
                                            ))
                                        ) : (
                                            <div className="dropdown-item disabled text-center py-3">
                                                No matching OBRs found
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* TABLE SECTION */}
                            <div className="unified-draft-table-box">
                                {!selectedObrId ? (
                                    <div className="empty-state">
                                        Select an OBR to load asset particulars.
                                    </div>
                                ) : loadingParticulars ? (
                                    <div className="empty-state">Loading items...</div>
                                ) : (
                                    <div
                                        className={`unified-scroller ${registrationRows.length <= 1 ? 'no-scroll' : ''
                                            }`}
                                    >
                                        <table className="bold-draft-table">
                                            <thead>
                                                <tr>
                                                    <th>Particulars</th>
                                                    <th>Description</th>
                                                    <th>Serial</th>
                                                    <th>Location</th>
                                                    <th>Custodian</th>
                                                    <th>Cost</th>
                                                    <th>Salvage</th>
                                                    <th>Date</th>
                                                    <th>Life</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {registrationRows.map((row, index) => (
                                                    <tr key={index}>
                                                        <td>{row.asset_name}</td>
                                                        <td>{row.description}</td>
                                                        <td className="text-muted fw-medium">
                                                            {generateSerialNumber(index)}
                                                        </td>

                                                        <td>
                                                            <input
                                                                required
                                                                className="form-control form-control-sm"
                                                                value={row.location}
                                                                onChange={(e) =>
                                                                    updateRow(index, 'location', e.target.value)
                                                                }
                                                            />
                                                        </td>

                                                        <td>
                                                            <input
                                                                required
                                                                className="form-control form-control-sm"
                                                                value={row.custodian}
                                                                onChange={(e) =>
                                                                    updateRow(index, 'custodian', e.target.value)
                                                                }
                                                            />
                                                        </td>

                                                        <td className="text-end">
                                                            ₱{row.acquisition_cost}
                                                        </td>

                                                        <td>
                                                            <input
                                                                required
                                                                min="0"
                                                                type="number"
                                                                className="form-control form-control-sm text-end"
                                                                value={row.salvage_value}
                                                                onChange={(e) =>
                                                                    updateRow(index, 'salvage_value', e.target.value)
                                                                }
                                                            />
                                                        </td>

                                                        <td>{row.acquisition_date}</td>

                                                        <td>
                                                            <input
                                                                required
                                                                min="1"
                                                                type="number"
                                                                className="form-control form-control-sm text-center"
                                                                value={row.useful_life}
                                                                onChange={(e) =>
                                                                    updateRow(index, 'useful_life', e.target.value)
                                                                }
                                                            />
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* FOOTER — NOW FIXED */}
                        {selectedObrId && !loadingParticulars && (
                            <div className="modal-footer-modern">
                                <button
                                    type="button"
                                    className="btn btn-outline-secondary"
                                    onClick={() => setShowRegisterModal(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={handleRegister}
                                    disabled={
                                        !selectedObrId ||
                                        registrationRows.length === 0 ||
                                        loadingParticulars ||
                                        isRegistering
                                    }
                                >
                                    Register {registrationRows.length} Assets
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {showModal && selectedAsset && (
                <div className="modal fade show d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-lg modal-dialog-centered">
                        <div className="modal-content border-0 shadow-lg rounded-4">
                            <div className="modal-header border-bottom-0 pb-0">
                                <div>
                                    <h5 className="modal-title fw-bold">Property Card</h5>
                                    <p className="text-muted small mb-0">Asset details, depreciation, and procurement reference</p>
                                </div>
                                <button className="btn-close" onClick={() => setShowModal(false)}></button>
                            </div>

                            <div className="modal-body p-4" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
                                <div className="property-card mb-4 bg-light p-3 rounded-3">
                                    <div className="fw-bold text-success mb-3 border-bottom pb-2">
                                        <i className="bi bi-info-circle me-2"></i>Asset Information
                                    </div>

                                    <div className="row g-3">
                                        <div className="col-md-6">
                                            <Detail label="Asset ID" value={selectedAsset.asset_id} />
                                            <Detail label="Serial Number" value={selectedAsset.serialno} />
                                            <Detail label="Particulars" value={selectedAsset.asset_name} />
                                        </div>
                                        <div className="col-md-6">
                                            <Detail label="Description" value={selectedAsset.description || 'N/A'} />
                                            <Detail label="Location" value={selectedAsset.location} />
                                            <Detail label="Custodian" value={selectedAsset.custodian} />
                                            <Detail label="Acquisition Date" value={parseDate(selectedAsset.acquisition_date).toLocaleDateString()} />
                                        </div>
                                    </div>
                                </div>

                                <div className="property-card mb-4 border p-3 rounded-3">
                                    <div className="fw-bold text-success mb-3 border-bottom pb-2">
                                        <i className="bi bi-cash-stack me-2"></i>Financial Information
                                    </div>

                                    <div className="row g-3">
                                        <div className="col-md-4">
                                            <Detail label="Acquisition Cost" value={`₱ ${Number(selectedAsset.acquisition_cost).toLocaleString()}`} />
                                        </div>
                                        <div className="col-md-4">
                                            <Detail label="Salvage Value" value={`₱ ${Number(selectedAsset.salvage_value || 0).toLocaleString()}`} />
                                        </div>
                                        <div className="col-md-4">
                                            <Detail label="Useful Life" value={`${selectedAsset.useful_life} years`} />
                                        </div>
                                    </div>
                                </div>

                                <div className="property-card mb-4 border p-3 rounded-3 shadow-sm" style={{ backgroundColor: '#f8fff8' }}>
                                    <div className="fw-bold text-success mb-3 border-bottom pb-2">
                                        <i className="bi bi-graph-down me-2"></i>Depreciation Status
                                    </div>

                                    {(() => {
                                        const dep = computeDepreciation(selectedAsset)
                                        return (
                                            <div className="row g-3">
                                                <div className="col-md-4">
                                                    <Detail label="Annual Depreciation" value={`₱ ${dep.annualDepreciation.toLocaleString(undefined, { maximumFractionDigits: 2 })}`} />
                                                </div>
                                                <div className="col-md-4">
                                                    <Detail label="Accumulated Depreciation" value={`₱ ${dep.accumulatedDepreciation.toLocaleString(undefined, { maximumFractionDigits: 2 })}`} />
                                                </div>
                                                <div className="col-md-4">
                                                    <Detail label="Years of Use" value={`${dep.yearsUsed} year${dep.yearsUsed !== 1 ? 's' : ''}`} />
                                                </div>
                                                <div className="col-12 mt-3 pt-2 border-top d-flex justify-content-between align-items-center">
                                                    <span className="fw-bold text-dark">Current Book Value</span>
                                                    <span className="h5 mb-0 fw-bold text-success">₱ {dep.bookValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                                                </div>
                                            </div>
                                        )
                                    })()}
                                </div>

                                <div className="property-card border p-3 rounded-3">
                                    <div className="fw-bold text-success mb-3 border-bottom pb-2">
                                        <i className="bi bi-journal-text me-2"></i>Procurement Context
                                    </div>

                                    <div className="row g-3">
                                        <div className="col-md-6">
                                            <Detail label="JEV Reference" value={selectedAsset.jev_id} />
                                            <Detail label="JEV Date" value={selectedAsset.jev_date ? new Date(selectedAsset.jev_date).toLocaleDateString() : 'N/A'} />
                                            <Detail label="OBR ID" value={selectedAsset.obr_id || 'N/A'} />
                                        </div>
                                        <div className="col-md-6">
                                            <Detail label="Supplier/Payee" value={selectedAsset.supplier || 'N/A'} />
                                            <Detail label="Procurement Type" value={selectedAsset.procurement_type || 'N/A'} />
                                            <Detail label="Total OBR Amount" value={selectedAsset.obr_amount ? `₱ ${Number(selectedAsset.obr_amount).toLocaleString()}` : 'N/A'} />
                                        </div>
                                        <div className="col-12">
                                            <Detail label="Purpose" value={selectedAsset.purpose || 'N/A'} />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="modal-footer border-top-0 pt-0">
                                <button className="btn btn-primary px-5 py-2" onClick={() => setShowModal(false)}>
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <SuccessModal isOpen={showSuccessModal} onClose={() => setShowSuccessModal(false)} title="Assets Registered" message={successMessage} />

            {showErrorModal && (
                <>
                    <div
                        className="asset-modal-backdrop"
                        onClick={() => {
                            setShowErrorModal(false)
                            setShowRegisterModal(true)
                        }}
                    />

                    <div className="asset-modal">
                        <div className="modal-header-modern">
                            <div>
                                <div className="modal-title text-danger">Registration Error</div>
                                <div className="modal-subtitle text-muted">Please correct the required fields before submitting.</div>
                            </div>

                            <button
                                className="btn-close-modern"
                                onClick={() => {
                                    setShowErrorModal(false)
                                    setShowRegisterModal(true)
                                }}
                            >
                                ✕
                            </button>
                        </div>

                        <div className="asset-modal-body">
                            <div className="error-message-box">
                                <i className="bi bi-exclamation-triangle-fill text-danger me-2"></i>
                                {errorMessage}
                            </div>
                        </div>

                        <div className="asset-modal-footer">
                            <button
                                className="btn-primary-green w-100"
                                onClick={() => {
                                    setShowErrorModal(false)
                                    setShowRegisterModal(true)
                                }}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    )
}

function Detail({ label, value }: { label: string; value: string | number }) {
    return (
        <div className="mb-2">
            <label className="text-muted small d-block">{label}</label>
            <span className="fw-medium text-dark">{value}</span>
        </div>
    )
}
