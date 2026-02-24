import { useState, useEffect } from 'react'
import { parseUacsExcel } from '../../utils/excelParser'
import uacsFile from '../../assets/List of Sub-Object Code - 20260208.xlsx'
import type { UacsOption } from '../../utils/excelParser'

function Content() {
    const [data, setData] = useState<UacsOption[]>([])
    const [filteredData, setFilteredData] = useState<UacsOption[]>([])
    const [loading, setLoading] = useState(true)
    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 20
    const [search, setSearch] = useState('')
    const [selectedClassification, setSelectedClassification] = useState('')
    const [selectedSubClass, setSelectedSubClass] = useState('')
    const [selectedGroup, setSelectedGroup] = useState('')
    const [selectedObjectCode, setSelectedObjectCode] = useState('')
    const [selectedAccountTitle, setSelectedAccountTitle] = useState('')

    const getUniqueValues = (key: keyof UacsOption) => {
        return [...new Set(data.map(item => item[key]).filter(Boolean))]
    }

    useEffect(() => {
        loadExcelData()
    }, [])

    useEffect(() => {
        const filtered = data.filter((item) => {
            const searchLower = search.toLowerCase()

            const matchesSearch =
                item.uacs.toLowerCase().includes(searchLower) ||
                item.subObjectCode.toLowerCase().includes(searchLower) ||
                item.classification.toLowerCase().includes(searchLower) ||
                item.subClass.toLowerCase().includes(searchLower) ||
                item.group.toLowerCase().includes(searchLower) ||
                item.objectCode.toLowerCase().includes(searchLower)

            const matchesClassification =
                !selectedClassification || item.classification === selectedClassification

            const matchesSubClass =
                !selectedSubClass || item.subClass === selectedSubClass

            const matchesGroup =
                !selectedGroup || item.group === selectedGroup

            const matchesObjectCode =
                !selectedObjectCode || item.objectCode === selectedObjectCode

            const matchesAccountTitle =
                !selectedAccountTitle || item.subObjectCode === selectedAccountTitle

            return (
                matchesSearch &&
                matchesClassification &&
                matchesSubClass &&
                matchesGroup &&
                matchesObjectCode &&
                matchesAccountTitle
            )
        })

        setFilteredData(filtered)
        setCurrentPage(1)
    }, [
        search,
        selectedClassification,
        selectedSubClass,
        selectedGroup,
        selectedObjectCode,
        selectedAccountTitle,
        data
    ])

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

            <div className="coa-filter-modern mb-4">
                <div className="coa-filter-grid">
                    <div className="coa-filter-item">
                        <label>
                            <i className="bi bi-diagram-3"></i>
                            Classification
                        </label>
                        <select
                            value={selectedClassification}
                            onChange={(e) => setSelectedClassification(e.target.value)}
                        >
                            <option value="">All Classifications</option>
                            {getUniqueValues('classification').map((value, index) => (
                                <option key={index} value={value}>{value}</option>
                            ))}
                        </select>
                    </div>
                    <div className="coa-filter-item">
                        <label>
                            <i className="bi bi-layers"></i>
                            Sub-Class
                        </label>
                        <select
                            value={selectedSubClass}
                            onChange={(e) => setSelectedSubClass(e.target.value)}
                        >
                            <option value="">All Sub-Classes</option>
                            {getUniqueValues('subClass').map((value, index) => (
                                <option key={index} value={value}>{value}</option>
                            ))}
                        </select>
                    </div>
                    <div className="coa-filter-item">
                        <label>
                            <i className="bi bi-collection"></i>
                            Group
                        </label>
                        <select
                            value={selectedGroup}
                            onChange={(e) => setSelectedGroup(e.target.value)}
                        >
                            <option value="">All Groups</option>
                            {getUniqueValues('group').map((value, index) => (
                                <option key={index} value={value}>{value}</option>
                            ))}
                        </select>
                    </div>
                    <div className="coa-filter-item">
                        <label>
                            <i className="bi bi-upc-scan"></i>
                            Object Code
                        </label>
                        <select
                            value={selectedObjectCode}
                            onChange={(e) => setSelectedObjectCode(e.target.value)}
                        >
                            <option value="">All Object Codes</option>
                            {getUniqueValues('objectCode').map((value, index) => (
                                <option key={index} value={value}>{value}</option>
                            ))}
                        </select>
                    </div>
                    <div className="coa-filter-item">
                        <label>
                            <i className="bi bi-journal-text"></i>
                            Account Title
                        </label>
                        <select
                            value={selectedAccountTitle}
                            onChange={(e) => setSelectedAccountTitle(e.target.value)}
                        >
                            <option value="">All Account Titles</option>
                            {getUniqueValues('subObjectCode').map((value, index) => (
                                <option key={index} value={value}>{value}</option>
                            ))}
                        </select>
                    </div>
                    <div className="coa-filter-item">
                        <label>
                            <i className="bi bi-search"></i>
                            Search
                        </label>
                        <input
                            type="text"
                            placeholder="Search anything..."
                            value={search}
                            onChange={handleSearchChange}
                        />
                    </div>
                    <div className="coa-filter-actions">
                        <button
                            onClick={() => {
                                setSelectedClassification('')
                                setSelectedSubClass('')
                                setSelectedGroup('')
                                setSelectedObjectCode('')
                                setSelectedAccountTitle('')
                                setSearch('')
                            }}
                        >
                            Clear Filters
                        </button>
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

