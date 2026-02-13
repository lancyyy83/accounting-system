import { useState, useEffect } from 'react'
import { getCurrentUserActionPermissions } from '../../config/routeAccess'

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
    // Joined fields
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
}

export default function AssetRegistry() {
    const permissions = getCurrentUserActionPermissions()
    const canRegisterAssets = permissions?.assetRegistry?.canRegister ?? false
    const [selectedAsset, setSelectedAsset] = useState<AssetItem | null>(null)
    const [showModal, setShowModal] = useState(false)
    const [showRegisterModal, setShowRegisterModal] = useState(false)
    const [isRegistering, setIsRegistering] = useState(false)
    const [procurementJevs, setProcurementJevs] = useState<ProcurementJev[]>([])
    const [loadingProcurement, setLoadingProcurement] = useState(false)
    const [assets, setAssets] = useState<AssetItem[]>([])
    const [loadingAssets, setLoadingAssets] = useState(false)

    // Registration Form State
    const [selectedObrId, setSelectedObrId] = useState('')
    const [loadingParticulars, setLoadingParticulars] = useState(false)
    const [registrationRows, setRegistrationRows] = useState<RegistrationRow[]>([])
    const [obrSearchTerm, setObrSearchTerm] = useState('')
    const [showObrDropdown, setShowObrDropdown] = useState(false)

    useEffect(() => {
        fetchEligibleObrs()
        fetchAssets()
    }, [])

    const fetchEligibleObrs = async () => {
        setLoadingProcurement(true)
        try {
            const response = await fetch('http://localhost:3001/api/assets/eligible-obrs')
            const data = await response.json()
            setProcurementJevs(data)
        } catch (error) {
            console.error('Error fetching procurement OBRs:', error)
        } finally {
            setLoadingProcurement(false)
        }
    }

    const fetchAssets = async () => {
        setLoadingAssets(true)
        try {
            const response = await fetch('http://localhost:3001/api/assets')
            const data = await response.json()
            setAssets(data)
        } catch (error) {
            console.error('Error fetching assets:', error)
        } finally {
            setLoadingAssets(false)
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
            const response = await fetch(`http://localhost:3001/api/assets/obr-particulars/${obrId}`)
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
                        location: '',
                        custodian: '',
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

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault()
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
            const formattedAssets = registrationRows.map((row) => ({
                ...row,
                acquisition_cost: Number(row.acquisition_cost),
                acquisition_date: new Date(row.acquisition_date).getTime(),
                useful_life: Number(row.useful_life),
                salvage_value: Number(row.salvage_value),
            }))

            const response = await fetch('http://localhost:3001/api/assets/register-bulk', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    jev_id: selectedObr.jev_id,
                    assets: formattedAssets,
                }),
            })

            const data = await response.json()
            if (data.success) {
                alert(`${data.assets.length} assets registered successfully`)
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
            <div className="asset-registry p-4 shadow-main">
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
                                    <tr key={asset.asset_id} className={selectedAsset?.asset_id === asset.asset_id ? 'selected-row' : ''} onClick={() => setSelectedAsset(asset)}>
                                        <td className="fw-medium">{asset.asset_id}</td>
                                        <td>{asset.asset_name}</td>
                                        <td>{asset.description}</td>
                                        <td className="text-muted">{asset.serialno}</td>
                                        <td className="text-muted">{asset.location}</td>
                                        <td>{asset.custodian}</td>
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

                    <button className="btn btn-outline-primary" disabled={!selectedAsset} onClick={() => setShowModal(true)}>
                        View Property Card
                    </button>
                </div>
            </div>

            {/* Asset Registration Modal */}
            {showRegisterModal && (
                <>
                    <div className="asset-modal">
                        <div className="asset-modal-header">
                            <h6 className="mb-0">Register New Assets</h6>
                            <button
                                onClick={() => {
                                    setShowRegisterModal(false)
                                    setRegistrationRows([])
                                    setSelectedObrId('')
                                    setObrSearchTerm('')
                                    setShowObrDropdown(false)
                                }}
                            >
                                x
                            </button>
                        </div>
                        <div className="asset-modal-body p-4">
                            <form onSubmit={handleRegister}>
                                <div className="mb-4 position-relative">
                                    <label className="form-label small fw-bold">Select Approved OBR (with JEV)</label>
                                    <div className="input-group">
                                        <span className="input-group-text bg-white border-end-0">
                                            <i className="bi bi-search"></i>
                                        </span>
                                        <input
                                            type="text"
                                            className="form-control border-start-0"
                                            placeholder="Search OBR ID or Payee..."
                                            value={selectedObrId ? `${selectedObrId} - ${procurementJevs.find((o) => o.obr_id === selectedObrId)?.payee}` : obrSearchTerm}
                                            onFocus={() => {
                                                setShowObrDropdown(true)
                                            }}
                                            onChange={(e) => {
                                                if (selectedObrId) {
                                                    setSelectedObrId('')
                                                    setRegistrationRows([])
                                                }
                                                setObrSearchTerm(e.target.value)
                                                setShowObrDropdown(true)
                                            }}
                                        />
                                        {selectedObrId && (
                                            <button
                                                className="btn btn-outline-secondary"
                                                type="button"
                                                onClick={() => {
                                                    setSelectedObrId('')
                                                    setObrSearchTerm('')
                                                    setRegistrationRows([])
                                                }}
                                            >
                                                <i className="bi bi-x-lg"></i>
                                            </button>
                                        )}
                                    </div>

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
                                                        <div className="small text-success">₱{Number(obr.total_amount).toLocaleString()}</div>
                                                    </button>
                                                ))
                                            ) : (
                                                <div className="dropdown-item disabled text-center py-3">No matching OBRs found</div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {loadingParticulars && (
                                    <div className="text-center py-3">
                                        <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
                                        <span className="ms-2 small text-muted">Loading items from OBR...</span>
                                    </div>
                                )}

                                {selectedObrId && !loadingParticulars && (
                                    <div className="registration-lines">
                                        <div className="d-flex justify-content-between align-items-center mb-2">
                                            <h6 className="mb-0 fw-bold small text-primary">Asset Items to Register</h6>
                                        </div>

                                        <div className="table-responsive shadow-sm rounded" style={{ maxHeight: '400px' }}>
                                            <table className="table table-sm align-middle">
                                                <thead className="table-header-green sticky-top">
                                                    <tr>
                                                        <th style={{ width: '180px' }}>Particulars</th>
                                                        <th style={{ width: '180px' }}>Description</th>
                                                        <th style={{ width: '150px' }}>Serial No.</th>
                                                        <th style={{ width: '130px' }}>Location</th>
                                                        <th style={{ width: '130px' }}>Custodian</th>
                                                        <th style={{ width: '110px' }}>Cost</th>
                                                        <th style={{ width: '110px' }}>Salvage</th>
                                                        <th style={{ width: '120px' }}>Acq. Date</th>
                                                        <th style={{ width: '80px' }}>Life</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {registrationRows.map((row, index) => (
                                                        <tr key={index}>
                                                            <td>
                                                                <input type="text" className="form-control form-control-sm bg-light" readOnly value={row.asset_name} />
                                                            </td>
                                                            <td>
                                                                <input type="text" className="form-control form-control-sm bg-light" readOnly value={row.description} />
                                                            </td>
                                                            <td>
                                                                <input type="text" className="form-control form-control-sm" required value={row.serialno} onChange={(e) => updateRow(index, 'serialno', e.target.value)} />
                                                            </td>
                                                            <td>
                                                                <input type="text" className="form-control form-control-sm" required value={row.location} onChange={(e) => updateRow(index, 'location', e.target.value)} />
                                                            </td>
                                                            <td>
                                                                <input type="text" className="form-control form-control-sm" required value={row.custodian} onChange={(e) => updateRow(index, 'custodian', e.target.value)} />
                                                            </td>
                                                            <td>
                                                                <input type="number" className="form-control form-control-sm text-end bg-light" readOnly value={row.acquisition_cost} />
                                                            </td>
                                                            <td>
                                                                <input type="number" className="form-control form-control-sm text-end" required value={row.salvage_value} onChange={(e) => updateRow(index, 'salvage_value', e.target.value)} />
                                                            </td>
                                                            <td>
                                                                <input type="date" className="form-control form-control-sm bg-light" readOnly value={row.acquisition_date} />
                                                            </td>
                                                            <td>
                                                                <input type="number" className="form-control form-control-sm text-center" required value={row.useful_life} onChange={(e) => updateRow(index, 'useful_life', e.target.value)} />
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}

                                <div className="mt-4 d-flex gap-2">
                                    <button type="submit" className="btn btn-primary flex-grow-1" disabled={!selectedObrId || registrationRows.length === 0 || loadingParticulars || isRegistering}>
                                        {isRegistering ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                Registering...
                                            </>
                                        ) : (
                                            `Register ${registrationRows.length} Asset${registrationRows.length !== 1 ? 's' : ''}`
                                        )}
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary"
                                        onClick={() => {
                                            setShowRegisterModal(false)
                                            setRegistrationRows([])
                                            setSelectedObrId('')
                                            setObrSearchTerm('')
                                            setShowObrDropdown(false)
                                        }}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                    <div
                        className="asset-modal-backdrop"
                        onClick={() => {
                            setShowRegisterModal(false)
                            setRegistrationRows([])
                            setSelectedObrId('')
                            setObrSearchTerm('')
                            setShowObrDropdown(false)
                        }}
                    />
                </>
            )}

            {showModal && selectedAsset && (
                <>
                    <div className="asset-modal">
                        <div className="asset-modal-header">
                            <h6>Property Card - {selectedAsset.asset_id}</h6>
                            <button onClick={() => setShowModal(false)}>x</button>
                        </div>

                        <div className="asset-modal-body">
                            <h6 className="section-title small fw-bold text-primary mb-3 border-bottom pb-1">Asset Information</h6>
                            <Detail label="Asset ID" value={selectedAsset.asset_id} />
                            <Detail label="Particulars" value={selectedAsset.asset_name} />
                            <Detail label="Description" value={selectedAsset.description || 'N/A'} />
                            <Detail label="Serial Number" value={selectedAsset.serialno} />
                            <Detail label="Location" value={selectedAsset.location} />
                            <Detail label="Custodian" value={selectedAsset.custodian} />
                            <Detail label="Acquisition Date" value={parseDate(selectedAsset.acquisition_date).toLocaleDateString()} />

                            <h6 className="section-title small fw-bold text-primary mt-4 mb-3 border-bottom pb-1">Financial Basics</h6>
                            <Detail label="Acquisition Cost" value={`₱ ${Number(selectedAsset.acquisition_cost).toLocaleString()}`} />
                            <Detail label="Salvage Value" value={`₱ ${Number(selectedAsset.salvage_value || 0).toLocaleString()}`} />
                            <Detail label="Useful Life" value={`${selectedAsset.useful_life} years`} />

                            <h6 className="section-title small fw-bold text-primary mt-4 mb-3 border-bottom pb-1">Current Depreciation Status</h6>
                            {(() => {
                                const dep = computeDepreciation(selectedAsset)
                                return (
                                    <>
                                        <Detail label="Annual Depreciation" value={`₱ ${dep.annualDepreciation.toLocaleString(undefined, { maximumFractionDigits: 2 })}`} />
                                        <Detail label="Accumulated Depreciation" value={`₱ ${dep.accumulatedDepreciation.toLocaleString(undefined, { maximumFractionDigits: 2 })}`} />
                                        <Detail label="Years of Use" value={`${dep.yearsUsed} year${dep.yearsUsed !== 1 ? 's' : ''}`} />
                                        <div className="detail-row mt-2 pt-2 border-top">
                                            <span className="fw-bold text-dark">Current Book Value</span>
                                            <span className="fw-bold text-success" style={{ fontSize: '1.1rem' }}>
                                                ₱ {dep.bookValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                            </span>
                                        </div>
                                    </>
                                )
                            })()}

                            <h6 className="section-title small fw-bold text-primary mt-4 mb-3 border-bottom pb-1">Procurement Context (OBR/JEV)</h6>
                            <Detail label="JEV Reference" value={selectedAsset.jev_id} />
                            <Detail label="JEV Date" value={selectedAsset.jev_date ? new Date(selectedAsset.jev_date).toLocaleDateString() : 'N/A'} />
                            <Detail label="OBR ID" value={selectedAsset.obr_id || 'N/A'} />
                            <Detail label="Supplier/Payee" value={selectedAsset.supplier || 'N/A'} />
                            <Detail label="Procurement Type" value={selectedAsset.procurement_type || 'N/A'} />
                            <Detail label="Purpose" value={selectedAsset.purpose || 'N/A'} />
                            <Detail label="Total OBR Amount" value={selectedAsset.obr_amount ? `₱ ${Number(selectedAsset.obr_amount).toLocaleString()}` : 'N/A'} />
                        </div>

                        <div className="asset-modal-footer">
                            <button className="btn btn-outline-primary w-100" onClick={() => setShowModal(false)}>
                                Close
                            </button>
                        </div>
                    </div>

                    <div className="asset-modal-backdrop" onClick={() => setShowModal(false)} />
                </>
            )}
        </div>
    )
}

function Detail({ label, value }: { label: string; value: string | number }) {
    return (
        <div className="detail-row">
            <span>{label}</span>
            <span>{value}</span>
        </div>
    )
}
