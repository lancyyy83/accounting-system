import { useState, useEffect } from 'react'
import { parseUacsExcel } from '../../utils/excelParser'
import uacsFile from '../../assets/List of Sub-Object Code - 20260208.xlsx'
import type { UacsOption } from '../../utils/excelParser'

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
        <div className="charts-of-accounts-content p-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div className="title-section">
                    <h4 className="fw-bold mb-1 text-dark">Charts of Accounts</h4>
                    <p className="text-muted small mb-0">Unified Accounts Code Structure (UACS) Reference</p>
                </div>
            </div>

            <div className="filters-container bg-white p-4 rounded-4 shadow-sm mb-4">
                <div className="row g-3 align-items-end">
                    <div className="col-md-12">
                        <label className="form-label small fw-bold text-muted text-uppercase">Search Accounts</label>
                        <div className="input-group">
                            <span className="input-group-text bg-white border-end-0">
                                <i className="bi bi-search text-muted"></i>
                            </span>
                            <input type="text" className="form-control border-start-0 ps-0" placeholder="Search by UACS code, account title, or classification..." value={search} onChange={handleSearchChange} />
                        </div>
                    </div>
                </div>
            </div>

            <div className="table-container shadow-sm rounded-4 overflow-hidden bg-white">
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="table-header-green">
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
                                        <td className="fw-bold uacs-text">{item.uacs}</td>
                                        <td className="pe-4 text-center">
                                            <span className={`badge rounded-pill ${item.status?.toLowerCase() === 'active' ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}`}>{item.status || 'Active'}</span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={7} className="text-center py-5 text-muted">
                                        No UACS accounts found matching your search.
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
                            <ul className="pagination mb-0">
                                <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                    <button className="page-link" onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))} disabled={currentPage === 1}>
                                        <i className="bi bi-chevron-left small"></i>
                                    </button>
                                </li>

                                {[...Array(Math.min(totalPages, 7))].map((_, i) => {
                                    let pageNum
                                    if (totalPages <= 7) {
                                        pageNum = i + 1
                                    } else {
                                        if (currentPage <= 4) pageNum = i + 1
                                        else if (currentPage >= totalPages - 3) pageNum = totalPages - 6 + i
                                        else pageNum = currentPage - 3 + i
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
                                        <i className="bi bi-chevron-right small"></i>
                                    </button>
                                </li>
                            </ul>
                        </nav>
                    </div>
                )}
            </div>
        </div>
    )
}

export default Content

