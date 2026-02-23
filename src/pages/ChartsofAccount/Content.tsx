import { useState, useEffect } from 'react'
import { API_BASE_URL } from '../../config/api'
import ObligationDetailsModal from '../BudgetMonitoring/ObligationDetailsModal'

interface ChartOfAccountItem {
    uacs_code: string
    account_title: string
    procurement_type: string
    amount: number | string
    obr_id: string
}

function Content() {
    const [data, setData] = useState<ChartOfAccountItem[]>([])
    const [loading, setLoading] = useState(true)

    // Modal state
    const [selectedObr, setSelectedObr] = useState<any | null>(null)
    const [showModal, setShowModal] = useState(false)

    // Pagination states
    const [currentPage, setCurrentPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [totalItems, setTotalItems] = useState(0)
    const itemsPerPage = 10

    // Filter states
    const [regions, setRegions] = useState<string[]>([])
    const [branches, setBranches] = useState<any[]>([])
    const [funds, setFunds] = useState<any[]>([])
    const [departments, setDepartments] = useState<any[]>([])

    const [filters, setFilters] = useState({
        region: '',
        branch: '',
        fund: '',
        department: '',
        search: '',
    })

    useEffect(() => {
        fetchFilterOptions()
        fetchData()
    }, [])

    useEffect(() => {
        setCurrentPage(1)
        const timer = setTimeout(() => {
            fetchData(1)
        }, 300)
        return () => clearTimeout(timer)
    }, [filters])

    useEffect(() => {
        fetchData(currentPage)
    }, [currentPage])

    const fetchFilterOptions = async () => {
        try {
            const [branchesRes, fundsRes, deptsRes] = await Promise.all([fetch(`${API_BASE_URL}/branches`), fetch(`${API_BASE_URL}/funds`), fetch(`${API_BASE_URL}/departments`)])

            const [branchesData, fundsData, deptsData] = await Promise.all([branchesRes.json(), fundsRes.json(), deptsRes.json()])

            setBranches(branchesData)
            setFunds(fundsData)
            setDepartments(deptsData)

            // Extract unique regions
            const uniqueRegions = Array.from(new Set(branchesData.map((b: any) => b.region).filter(Boolean))) as string[]
            setRegions(uniqueRegions)
        } catch (error) {
            console.error('Error fetching filter options:', error)
        }
    }

    const fetchData = async (page = currentPage) => {
        try {
            setLoading(true)
            const queryParams = new URLSearchParams()
            if (filters.region) queryParams.append('region', filters.region)
            if (filters.branch) queryParams.append('branch', filters.branch)
            if (filters.fund) queryParams.append('fund', filters.fund)
            if (filters.department) queryParams.append('department', filters.department)
            if (filters.search) queryParams.append('search', filters.search)

            queryParams.append('page', page.toString())
            queryParams.append('limit', itemsPerPage.toString())

            const response = await fetch(`${API_BASE_URL}/obligations/approved-particulars?${queryParams}`)
            const result = await response.json()

            if (result.data) {
                setData(result.data)
                setTotalPages(result.totalPages || 1)
                setTotalItems(result.total || 0)
            } else {
                setData([])
                setTotalPages(1)
                setTotalItems(0)
            }
        } catch (error) {
            console.error('Error fetching charts of accounts data:', error)
            setData([])
        } finally {
            setLoading(false)
        }
    }

    const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
        const { name, value } = e.target
        setFilters((prev) => ({ ...prev, [name]: value }))
    }

    const handleRowClick = async (obrId: string) => {
        try {
            const response = await fetch(`${API_BASE_URL}/obligations/${obrId}`)
            if (response.ok) {
                const data = await response.json()
                setSelectedObr(data)
                setShowModal(true)
            }
        } catch (error) {
            console.error('Error fetching obligation details:', error)
        }
    }

    const formatCurrency = (amount: number | string) => {
        const num = typeof amount === 'string' ? parseFloat(amount) : amount
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP',
        }).format(num)
    }

    return (
        <div className="charts-of-accounts-content p-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div className="title-section">
                    <h4 className="fw-bold text-dark mb-1">Charts of Accounts</h4>
                    <p className="text-muted small mb-0">List of particulars from approved and paid obligations</p>
                </div>
            </div>

            {/* Filters Section */}
            <div className="filters-container bg-white p-4 rounded-4 shadow-sm mb-4">
                <div className="row g-3">
                    <div className="col-md-2">
                        <label className="form-label small fw-bold text-muted">REGION</label>
                        <select name="region" className="form-select form-select-sm" value={filters.region} onChange={handleFilterChange}>
                            <option value="">All Regions</option>
                            {regions.map((r) => (
                                <option key={r} value={r}>
                                    {r}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="col-md-2">
                        <label className="form-label small fw-bold text-muted">BRANCH</label>
                        <select name="branch" className="form-select form-select-sm" value={filters.branch} onChange={handleFilterChange}>
                            <option value="">All Branches</option>
                            {branches
                                .filter((b) => !filters.region || b.region === filters.region)
                                .map((b) => (
                                    <option key={b.branch_id} value={b.branch_id}>
                                        {b.branch_name}
                                    </option>
                                ))}
                        </select>
                    </div>
                    <div className="col-md-2">
                        <label className="form-label small fw-bold text-muted">FUND</label>
                        <select name="fund" className="form-select form-select-sm" value={filters.fund} onChange={handleFilterChange}>
                            <option value="">All Funds</option>
                            {funds
                                .filter((f) => !filters.branch || f.branch_id === filters.branch)
                                .map((f) => (
                                    <option key={f.fund_id} value={f.fund_id}>
                                        {f.fund_name}
                                    </option>
                                ))}
                        </select>
                    </div>
                    <div className="col-md-3">
                        <label className="form-label small fw-bold text-muted">DEPARTMENT</label>
                        <select name="department" className="form-select form-select-sm" value={filters.department} onChange={handleFilterChange}>
                            <option value="">All Departments</option>
                            {departments.map((d) => (
                                <option key={d.dept_id} value={d.dept_id}>
                                    {d.dept_name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="col-md-3">
                        <label className="form-label small fw-bold text-muted">SEARCH</label>
                        <div className="input-group input-group-sm">
                            <span className="input-group-text bg-white border-end-0">
                                <i className="bi bi-search text-muted"></i>
                            </span>
                            <input type="text" name="search" className="form-control border-start-0 ps-0" placeholder="Search UACS, title or OBR..." value={filters.search} onChange={handleFilterChange} />
                        </div>
                    </div>
                </div>
            </div>

            <div className="table-container shadow-sm rounded-4 overflow-hidden bg-white">
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="table-header-green">
                            <tr>
                                <th className="ps-4">Account Code</th>
                                <th>Account Title</th>
                                <th>Procurement Type</th>
                                <th className="text-end pe-4">Total Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={4} className="text-center py-5">
                                        <div className="spinner-border text-success" role="status">
                                            <span className="visually-hidden">Loading...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : data.length > 0 ? (
                                data.map((item, index) => (
                                    <tr key={index} onClick={() => handleRowClick(item.obr_id)} style={{ cursor: 'pointer' }} className="account-row">
                                        <td className="ps-4 fw-semibold uacs-text">{item.uacs_code}</td>
                                        <td className="fw-medium">{item.account_title}</td>
                                        <td>
                                            <span className={`type-badge ${item.procurement_type.toLowerCase()}-badge`}>{item.procurement_type}</span>
                                        </td>
                                        <td className="text-end pe-4 fw-bold">{formatCurrency(item.amount)}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={4} className="text-center py-5 text-muted">
                                        No approved or paid particulars found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Controls */}
                {!loading && data.length > 0 && (
                    <div className="pagination-wrapper p-3 d-flex justify-content-between align-items-center border-top">
                        <div className="pagination-info small text-muted">
                            Showing <strong>{(currentPage - 1) * itemsPerPage + 1}</strong> to <strong>{Math.min(currentPage * itemsPerPage, totalItems)}</strong> of <strong>{totalItems}</strong> entries
                        </div>
                        <nav>
                            <ul className="pagination mb-0">
                                <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                    <button className="page-link" onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))} disabled={currentPage === 1}>
                                        <i className="bi bi-chevron-left small"></i>
                                    </button>
                                </li>

                                {[...Array(totalPages)].map((_, i) => {
                                    const pageNum = i + 1
                                    // Logic to show limited page numbers if there are many
                                    if (totalPages <= 7 || pageNum === 1 || pageNum === totalPages || (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)) {
                                        return (
                                            <li key={pageNum} className={`page-item ${currentPage === pageNum ? 'active' : ''}`}>
                                                <button className="page-link" onClick={() => setCurrentPage(pageNum)}>
                                                    {pageNum}
                                                </button>
                                            </li>
                                        )
                                    } else if ((pageNum === currentPage - 2 && pageNum > 1) || (pageNum === currentPage + 2 && pageNum < totalPages)) {
                                        return (
                                            <li key={pageNum} className="page-item disabled">
                                                <span className="page-link">...</span>
                                            </li>
                                        )
                                    }
                                    return null
                                })}

                                <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                                    <button className="page-link" onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages}>
                                        <i className="bi bi-chevron-right small"></i>
                                    </button>
                                </li>
                            </ul>
                        </nav>
                    </div>
                )}
            </div>

            {/* Obligation Details Modal */}
            <ObligationDetailsModal show={showModal} onHide={() => setShowModal(false)} obligation={selectedObr} />
        </div>
    )
}

export default Content
