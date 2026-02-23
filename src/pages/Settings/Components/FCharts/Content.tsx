import { useState, useEffect } from 'react'
import { parseUacsExcel } from '../../../../utils/excelParser'
import uacsFile from '../../../../assets/List of Sub-Object Code - 20260208.xlsx'
import type { UacsOption } from '../../../../utils/excelParser'

function Content() {
    const [data, setData] = useState<UacsOption[]>([])
    const [filteredData, setFilteredData] = useState<UacsOption[]>([])
    const [loading, setLoading] = useState(true)

    // Pagination states
    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 20

    // Search state
    const [search, setSearch] = useState('')

    useEffect(() => {
        loadExcelData()
    }, [])

    useEffect(() => {
        const filtered = data.filter((item) => {
            const searchLower = search.toLowerCase()
            return (
                item.uacs.toLowerCase().includes(searchLower) ||
                item.subObjectCode.toLowerCase().includes(searchLower) ||
                item.classification.toLowerCase().includes(searchLower) ||
                item.subClass.toLowerCase().includes(searchLower) ||
                item.group.toLowerCase().includes(searchLower) ||
                item.objectCode.toLowerCase().includes(searchLower)
            )
        })
        setFilteredData(filtered)
        setCurrentPage(1)
    }, [search, data])

    const loadExcelData = async () => {
        try {
            setLoading(true)
            const uacsData = await parseUacsExcel(uacsFile)
            setData(uacsData)
            setFilteredData(uacsData)
        } catch (error) {
            console.error('Error loading UACS data:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(e.target.value)
    }

    // Pagination calculations
    const indexOfLastItem = currentPage * itemsPerPage
    const indexOfFirstItem = indexOfLastItem - itemsPerPage
    const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem)
    const totalPages = Math.ceil(filteredData.length / itemsPerPage)
    const totalItems = filteredData.length

    return (
        <div className="settings-content-container p-4 bg-white rounded-4 shadow-sm">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h4 className="fw-bold mb-1 text-dark">Chart of Accounts Management</h4>
                    <p className="text-muted small mb-0">Manage and view Unified Accounts Code Structure (UACS)</p>
                </div>
            </div>

            <div className="filters-container mb-4">
                <div className="row g-3">
                    <div className="col-md-12">
                        <label className="form-label small fw-bold text-muted text-uppercase">Search UACS</label>
                        <div className="input-group">
                            <span className="input-group-text bg-white border-end-0">
                                <i className="bi bi-search text-muted"></i>
                            </span>
                            <input type="text" className="form-control border-start-0 ps-0" placeholder="Search by code, title, or classification..." value={search} onChange={handleSearchChange} />
                        </div>
                    </div>
                </div>
            </div>

            <div className="table-responsive shadow-sm rounded-4 overflow-hidden">
                <table className="table table-hover align-middle mb-0">
                    <thead className="table-light">
                        <tr>
                            <th className="ps-4">Classification</th>
                            <th>Sub-Class</th>
                            <th>Group</th>
                            <th>Object Code</th>
                            <th>Account Title</th>
                            <th>UACS Code</th>
                            <th className="pe-4 text-center">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={7} className="text-center py-5">
                                    <div className="spinner-border text-success" role="status">
                                        <span className="visually-hidden">Loading...</span>
                                    </div>
                                </td>
                            </tr>
                        ) : currentItems.length > 0 ? (
                            currentItems.map((item, index) => (
                                <tr key={index}>
                                    <td className="ps-4">{item.classification}</td>
                                    <td>{item.subClass}</td>
                                    <td>{item.group}</td>
                                    <td>{item.objectCode || '-'}</td>
                                    <td className="fw-medium">{item.subObjectCode}</td>
                                    <td className="fw-bold text-success">{item.uacs}</td>
                                    <td className="pe-4 text-center">
                                        <span className={`badge rounded-pill ${item.status?.toLowerCase() === 'active' ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}`}>{item.status || 'Active'}</span>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={7} className="text-center py-5 text-muted">
                                    No UACS accounts found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Controls */}
            {!loading && filteredData.length > 0 && (
                <div className="pagination-wrapper p-3 d-flex justify-content-between align-items-center border-top">
                    <div className="pagination-info small text-muted">
                        Showing <strong>{indexOfFirstItem + 1}</strong> to <strong>{Math.min(indexOfLastItem, totalItems)}</strong> of <strong>{totalItems}</strong> entries
                    </div>
                    <nav>
                        <ul className="pagination mb-0 pagination-sm">
                            <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                <button className="page-link" onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))} disabled={currentPage === 1}>
                                    <i className="bi bi-chevron-left"></i>
                                </button>
                            </li>

                            {[...Array(Math.min(totalPages, 5))].map((_, i) => {
                                let pageNum
                                if (totalPages <= 5) pageNum = i + 1
                                else {
                                    if (currentPage <= 3) pageNum = i + 1
                                    else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i
                                    else pageNum = currentPage - 2 + i
                                }

                                return (
                                    <li key={pageNum} className={`page-item ${currentPage === pageNum ? 'active' : ''}`}>
                                        <button className="page-link" onClick={() => setCurrentPage(pageNum)}>
                                            {pageNum}
                                        </button>
                                    </li>
                                )
                            })}

                            <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                                <button className="page-link" onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages}>
                                    <i className="bi bi-chevron-right"></i>
                                </button>
                            </li>
                        </ul>
                    </nav>
                </div>
            )}
        </div>
    )
}

export default Content

