import { API_BASE_URL } from '../../../../config/api'
import { useState, useEffect } from 'react'

interface UserLog {
    log_id: number
    user_id: number
    logintime: string
    logouttime: string
    username: string
    first_name: string
    last_name: string
    email: string
}

function Content() {
    // PLEASE DON'T REMOVE THE FIRST TWO PARENT CONTAINERS. THEY ARE NEEDED FOR THE SCROLLING AND PADDING TO WORK PROPERLY. THANK YOU!

    const [logs, setLogs] = useState<UserLog[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 20

    const [searchTerm, setSearchTerm] = useState('')
    const [fromDate, setFromDate] = useState('')
    const [toDate, setToDate] = useState('')
    const [activeOnly, setActiveOnly] = useState(false)

    const fetchLogs = async () => {
        try {
            setLoading(true)
            const response = await fetch(`${API_BASE_URL}/userlogs`)
            if (!response.ok) throw new Error('Failed to fetch user logs')
            const data = await response.json()
            setLogs(data)
            setCurrentPage(1)
            setError('')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load user logs')
            console.error('Error fetching logs:', err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchLogs()
    }, [])

    const formatDateTime = (dateString: string) => {
        const date = new Date(dateString)
        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        })
    }

    const calculateDuration = (loginTime: string, logoutTime: string) => {

        const login = new Date(loginTime)
        const logout = new Date(logoutTime)
        const diff = logout.getTime() - login.getTime()

        // If logout time equals login time, user is still logged in
        if (diff < 1000) {
            return <span className="badge badge-success">Active</span>
        }

        const hours = Math.floor(diff / (1000 * 60 * 60))
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
        const seconds = Math.floor((diff % (1000 * 60)) / 1000)

        return `${hours}h ${minutes}m ${seconds}s`
    }

    const filteredLogs = logs.filter((log) => {
        const fullName = `${log.first_name} ${log.last_name}`.toLowerCase()
        const username = log.username.toLowerCase()
        const email = log.email.toLowerCase()
        const search = searchTerm.toLowerCase()

        const matchesSearch =
            fullName.includes(search) ||
            username.includes(search) ||
            email.includes(search)

        const loginDate = new Date(log.logintime)

        const matchesFromDate = fromDate
            ? loginDate >= new Date(fromDate)
            : true

        const matchesToDate = toDate
            ? loginDate <= new Date(toDate + 'T23:59:59')
            : true

        const isActive =
            new Date(log.logouttime).getTime() -
            new Date(log.logintime).getTime() < 1000

        const matchesActive = activeOnly ? isActive : true

        return matchesSearch && matchesFromDate && matchesToDate && matchesActive
    })

    const totalPages = Math.ceil(filteredLogs.length / itemsPerPage)
    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = startIndex + itemsPerPage
    const currentLogs = filteredLogs.slice(startIndex, endIndex)

    if (loading) {
        return (
            <div className="settings-content-container p-4 bg-white">
                <div className="settings-card p-4">
                    <div className="text-center py-5">
                        <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="settings-content-container p-4 bg-white">
                <div className="settings-card p-4">
                    <div className="alert alert-danger">{error}</div>
                </div>
            </div>
        )
    }

    return (
        <div className="settings-content-container p-4 bg-white">
            <div className="settings-card p-4">
                <div className="d-flex justify-content-between align-items-start mb-4">
                    <div>
                        <h4 className="fw-bold mb-1">User Login History</h4>
                        <p className="text-muted mb-0" style={{ fontSize: '0.9rem' }}>
                            View and monitor user login activity and access records.
                        </p>
                    </div>

                    <button className="btn btn-outline-primary btn-sm" onClick={fetchLogs}>
                        <i className="bi bi-arrow-clockwise me-1"></i> Refresh
                    </button>
                </div>

                <div className="settings-filter-modern">
                    <div className="settings-filter-grid">

                        <div className="settings-filter-item">
                            <label>
                                <i className="bi bi-search"></i>
                                Search User
                            </label>
                            <input
                                type="text"
                                placeholder="Name, username, or email..."
                                value={searchTerm}
                                onChange={(e) => {
                                    setSearchTerm(e.target.value)
                                    setCurrentPage(1)
                                }}
                            />
                        </div>

                        <div className="settings-filter-item">
                            <label>
                                <i className="bi bi-calendar-event"></i>
                                From Date
                            </label>
                            <input
                                type="date"
                                value={fromDate}
                                onChange={(e) => {
                                    setFromDate(e.target.value)
                                    setCurrentPage(1)
                                }}
                            />
                        </div>

                        <div className="settings-filter-item">
                            <label>
                                <i className="bi bi-calendar-check"></i>
                                To Date
                            </label>
                            <input
                                type="date"
                                value={toDate}
                                onChange={(e) => {
                                    setToDate(e.target.value)
                                    setCurrentPage(1)
                                }}
                            />
                        </div>

                        <div className="settings-filter-item">
                            <label>
                                <i className="bi bi-lightning-charge"></i>
                                Status
                            </label>

                            <div className="form-check">
                                <input
                                    type="checkbox"
                                    className="form-check-input"
                                    checked={activeOnly}
                                    onChange={(e) => {
                                        setActiveOnly(e.target.checked)
                                        setCurrentPage(1)
                                    }}
                                />
                                <label>Active Only</label>
                            </div>
                        </div>

                        <div className="settings-filter-actions">
                            <button
                                onClick={() => {
                                    setSearchTerm('')
                                    setFromDate('')
                                    setToDate('')
                                    setActiveOnly(false)
                                    setCurrentPage(1)
                                }}
                            >
                                Clear Filters
                            </button>
                        </div>

                    </div>
                </div>

                {filteredLogs.length === 0 ? (
                    <div className="text-center py-5 text-muted">
                        <p>No login history found</p>
                    </div>
                ) : (
                    <>
                        <div className="approval-queue">
                            <table className="table align-middle">
                                <thead className="table-header-green">
                                    <tr>
                                        <th>User</th>
                                        <th>Email</th>
                                        <th>Login Time</th>
                                        <th>Logout Time</th>
                                        <th>Duration</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentLogs.map((log) => (
                                        <tr key={log.log_id}>
                                            <td>
                                                <div className="fw-semibold">
                                                    {log.first_name} {log.last_name}
                                                </div>
                                                <div className="text-muted small">@{log.username}</div>
                                            </td>
                                            <td>{log.email}</td>
                                            <td>{formatDateTime(log.logintime)}</td>
                                            <td>
                                                {new Date(log.logouttime).getTime() -
                                                    new Date(log.logintime).getTime() < 1000 ? (
                                                    <span className="text-muted">-</span>
                                                ) : (
                                                    formatDateTime(log.logouttime)
                                                )}
                                            </td>
                                            <td>{calculateDuration(log.logintime, log.logouttime)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {logs.length > 0 && (
                            <div className="pagination-wrapper p-3 d-flex justify-content-between align-items-center border-top">
                                <div className="pagination-info small text-muted">
                                    Showing <strong>{startIndex + 1}</strong> to{" "}
                                    <strong>{Math.min(endIndex, filteredLogs.length)}</strong> of{" "}
                                    <strong>{filteredLogs.length}</strong> entries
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
        </div>
    )
}

export default Content
