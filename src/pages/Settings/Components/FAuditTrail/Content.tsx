import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import ObligationDetailsModal from './ObligationDetailsModal'
import JevDetailsModal from './JevDetailsModal'
import AuditTrailFilters from './AuditTrailFilters'
import type { ObligationDetail } from '../../../Approval/types'
import { parseUacsExcel, parseFundClusterExcel, parseProgramProjectExcel } from '../../../../utils/excelParser'
import type { UacsOption, FundClusterOption, ProgramProjectOption } from '../../../../utils/excelParser'
import uacsFile from '../../../../assets/List of Sub-Object Code - 20260208.xlsx'
import fundClusterFile from '../../../../assets/List of Fund Cluster - 20260208.xlsx'
import programProjectFile from '../../../../assets/List of Program_Project - 20260208.xlsx'
import { API_BASE_URL } from '../../../../config/api'

interface AuditLog {
    id: number
    timestamp: string
    actor: string
    transactionId: string
    action: string
}

function Content() {
    // PLEASE DON'T REMOVE THE FIRST TWO PARENT CONTAINERS. THEY ARE NEEDED FOR THE SCROLLING AND PADDING TO WORK PROPERLY. THANK YOU!
    const location = useLocation()
    const [logs, setLogs] = useState<AuditLog[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [uacsOptions, setUacsOptions] = useState<UacsOption[]>([])
    const [fundClusterOptions, setFundClusterOptions] = useState<FundClusterOption[]>([])
    const [programProjectOptions, setProgramProjectOptions] = useState<ProgramProjectOption[]>([])

    const [selectedObligation, setSelectedObligation] = useState<ObligationDetail | null>(null)
    const [selectedJev, setSelectedJev] = useState<any | null>(null)
    const [isFetchingDetail, setIsFetchingDetail] = useState(false)

    const [search, setSearch] = useState('')
    const [fromDate, setFromDate] = useState('')
    const [toDate, setToDate] = useState('')
    const [selectedType, setSelectedType] = useState('All')
    const [selectedAction, setSelectedAction] = useState('All')

    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 20

    useEffect(() => {
        const initialize = async () => {
            await Promise.all([fetchLogs(), loadExcelData()])
        }
        initialize()
    }, [])

    useEffect(() => {
        fetchLogs()
    }, [search, fromDate, toDate, selectedType, selectedAction])

    useEffect(() => {
        if (location.state?.auditId && !loading && uacsOptions.length > 0) {
            const { auditId, action } = location.state
            handleViewDetails({
                transactionId: auditId,
                action: action || '',
            } as AuditLog)
            window.history.replaceState({}, document.title)
        }
    }, [location.state, loading, uacsOptions])

    const loadExcelData = async () => {
        try {
            const [uacsData, fundClusterData, programProjectData] = await Promise.all([parseUacsExcel(uacsFile), parseFundClusterExcel(fundClusterFile), parseProgramProjectExcel(programProjectFile)])
            setUacsOptions(uacsData)
            setFundClusterOptions(fundClusterData)
            setProgramProjectOptions(programProjectData)
        } catch (err) {
            console.error('Error loading excel data:', err)
        }
    }

    const getUacsDescription = (uacsCode: string): string => {
        const option = uacsOptions.find((o) => o.value === uacsCode)
        return option ? `${uacsCode} - ${option.label}` : uacsCode
    }

    const getFundClusterDescription = (code: string): string => {
        const option = fundClusterOptions.find((o) => o.value === code)
        return option ? `${code} - ${option.label}` : code
    }

    const getProgramProjectDescription = (code: string): string => {
        const option = programProjectOptions.find((o) => o.value === code)
        return option ? `${code} - ${option.label}` : code
    }

    const fetchLogs = async () => {
        try {
            setLoading(true)
            const params = new URLSearchParams()
            if (search) params.append('search', search)
            if (fromDate) params.append('fromDate', fromDate)
            if (toDate) params.append('toDate', toDate)
            if (selectedType !== 'All') params.append('type', selectedType)
            if (selectedAction !== 'All') params.append('action', selectedAction)

            const response = await fetch(`${API_BASE_URL}/audit-trail?${params}`)
            if (!response.ok) throw new Error('Failed to fetch audit trail logs')
            const data = await response.json()
            setLogs(data)
            setCurrentPage(1)
            setError('')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load audit trail logs')
            console.error('Error fetching audit trail logs:', err)
        } finally {
            setLoading(false)
        }
    }

    const handleClearFilters = () => {
        setSearch('')
        setFromDate('')
        setToDate('')
        setSelectedType('All')
        setSelectedAction('All')
    }

    const handleViewDetails = async (log: AuditLog) => {
        try {
            setIsFetchingDetail(true)
            const isObr = log.action.toUpperCase().includes('OBR')
            const endpoint = isObr ? `obligations/${log.transactionId}` : `jev/${log.transactionId}`

            const response = await fetch(`${API_BASE_URL}/${endpoint}`)
            if (!response.ok) throw new Error('Failed to fetch details')

            const data = await response.json()

            if (isObr) {
                setSelectedObligation(data)
            } else {
                setSelectedJev(data)
            }
        } catch (err) {
            alert('Error fetching details: ' + (err instanceof Error ? err.message : 'Unknown error'))
        } finally {
            setIsFetchingDetail(false)
        }
    }

    const formatTimestamp = (value: string) => {
        if (!value) return ''
        const date = new Date(value)
        return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
    }

    const totalPages = Math.ceil(logs.length / itemsPerPage)
    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = startIndex + itemsPerPage
    const currentLogs = logs.slice(startIndex, endIndex)

    const handlePageChange = (page: number) => {
        setCurrentPage(page)
    }

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1)
        }
    }

    const handlePreviousPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1)
        }
    }

    return (
        <div className="settings-content-container p-4 bg-white">
            <div className="settings-card p-4">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h4 className="text bold mb-0">Audit Trail</h4>
                    <button className="btn btn-primary d-flex" style={{ width: 'auto' }} onClick={fetchLogs}>
                        <i className="bi bi-arrow-clockwise"></i> Refresh
                    </button>
                </div>

                <AuditTrailFilters
                    search={search}
                    setSearch={setSearch}
                    fromDate={fromDate}
                    setFromDate={setFromDate}
                    toDate={toDate}
                    setToDate={setToDate}
                    selectedType={selectedType}
                    setSelectedType={setSelectedType}
                    selectedAction={selectedAction}
                    setSelectedAction={setSelectedAction}
                    onClear={handleClearFilters}
                />

                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                    </div>
                ) : error ? (
                    <div className="alert alert-danger">{error}</div>
                ) : logs.length === 0 ? (
                    <div className="text-center py-5 text-muted">
                        <p>No audit trail logs found</p>
                    </div>
                ) : (
                    <>
                        <div className="approval-queue">
                            <table className="table align-middle">
                                <thead className="table-header-green">
                                    <tr>
                                        <th>Timestamp</th>
                                        <th>Actor</th>
                                        <th>Transaction ID</th>
                                        <th>Action</th>
                                        <th className="text-center">Details</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentLogs.map((log) => (
                                        <tr key={log.id}>
                                            <td>{formatTimestamp(log.timestamp)}</td>
                                            <td>{log.actor}</td>
                                            <td>{log.transactionId}</td>
                                            <td>{log.action}</td>
                                            <td className="text-center">
                                                <button className="btn btn-sm edit-btn px-3" title="View Details" onClick={() => handleViewDetails(log)} disabled={isFetchingDetail}>
                                                    <i className="bi bi-eye me-0"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {logs.length > 0 && (
                            <div className="pagination-wrapper p-3 d-flex justify-content-between align-items-center border-top">
                                <div className="pagination-info small text-muted">
                                    Showing <strong>{startIndex + 1}</strong> to{" "}
                                    <strong>{Math.min(endIndex, logs.length)}</strong> of{" "}
                                    <strong>{logs.length}</strong> entries
                                </div>

                                <nav>
                                    <ul className="pagination mb-0">
                                        <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                            <button
                                                className="page-link"
                                                onClick={() =>
                                                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                                                }
                                                disabled={currentPage === 1}
                                            >
                                                <i className="bi bi-chevron-left small"></i>
                                            </button>
                                        </li>

                                        {[...Array(Math.min(totalPages, 7))].map((_, i) => {
                                            let pageNum

                                            if (totalPages <= 7) {
                                                pageNum = i + 1
                                            } else {
                                                if (currentPage <= 4) pageNum = i + 1
                                                else if (currentPage >= totalPages - 3)
                                                    pageNum = totalPages - 6 + i
                                                else pageNum = currentPage - 3 + i
                                            }

                                            return (
                                                <li
                                                    key={pageNum}
                                                    className={`page-item ${currentPage === pageNum ? 'active' : ''
                                                        }`}
                                                >
                                                    <button
                                                        className="page-link"
                                                        onClick={() => setCurrentPage(pageNum)}
                                                    >
                                                        {pageNum}
                                                    </button>
                                                </li>
                                            )
                                        })}

                                        <li
                                            className={`page-item ${currentPage === totalPages ? 'disabled' : ''
                                                }`}
                                        >
                                            <button
                                                className="page-link"
                                                onClick={() =>
                                                    setCurrentPage((prev) =>
                                                        Math.min(prev + 1, totalPages)
                                                    )
                                                }
                                                disabled={currentPage === totalPages}
                                            >
                                                <i className="bi bi-chevron-right small"></i>
                                            </button>
                                        </li>
                                    </ul>
                                </nav>
                            </div>
                        )}
                    </>
                )}
            </div>

            {selectedObligation && <ObligationDetailsModal selectedObligation={selectedObligation} setSelectedObligation={setSelectedObligation} getFundClusterDescription={getFundClusterDescription} getProgramProjectDescription={getProgramProjectDescription} getUacsDescription={getUacsDescription} />}
            {selectedJev && <JevDetailsModal selectedJev={selectedJev} setSelectedJev={setSelectedJev} getUacsDescription={getUacsDescription} />}
        </div>
    )
}


export default Content
