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

    const fetchLogs = async () => {
        try {
            setLoading(true)
            const response = await fetch(`${API_BASE_URL}/userlogs`)
            if (!response.ok) throw new Error('Failed to fetch user logs')
            const data = await response.json()
            setLogs(data)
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
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h4 className="text bold mb-0">User Login History</h4>
                    <button className="btn btn-outline-primary btn-sm" onClick={fetchLogs}>
                        <i className="bi bi-arrow-clockwise"></i> Refresh
                    </button>
                </div>

                {logs.length === 0 ? (
                    <div className="text-center py-5 text-muted">
                        <p>No login history found</p>
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="table table-hover">
                            <thead>
                                <tr>
                                    <th>User</th>
                                    <th>Email</th>
                                    <th>Login Time</th>
                                    <th>Logout Time</th>
                                    <th>Duration</th>
                                </tr>
                            </thead>
                            <tbody>
                                {logs.map((log) => (
                                    <tr key={log.log_id}>
                                        <td>
                                            <div className="fw-semibold">
                                                {log.first_name} {log.last_name}
                                            </div>
                                            <div className="text-muted small">@{log.username}</div>
                                        </td>
                                        <td>{log.email}</td>
                                        <td>{formatDateTime(log.logintime)}</td>
                                        <td>{new Date(log.logouttime).getTime() - new Date(log.logintime).getTime() < 1000 ? <span className="text-muted">-</span> : formatDateTime(log.logouttime)}</td>
                                        <td>{calculateDuration(log.logintime, log.logouttime)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    )
}

export default Content
