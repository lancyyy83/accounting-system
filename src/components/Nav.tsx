import { useState, useEffect, useRef } from 'react'
import { API_BASE_URL } from '../config/api'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import Profile from '../assets/sample-profile.png'

function Nav() {
    const [showDropdown, setShowDropdown] = useState(false)
    const [showNotifications, setShowNotifications] = useState(false)
    const [notifications, setNotifications] = useState<any[]>([])
    const [userName, setUserName] = useState('Guest')
    const navigate = useNavigate()
    const location = useLocation()
    const dropdownRef = useRef<HTMLDivElement>(null)
    const notificationRef = useRef<HTMLDivElement>(null)

    const pathnames = location.pathname.split('/').filter((x) => x)

    useEffect(() => {
        const userStr = localStorage.getItem('user')
        if (userStr) {
            const user = JSON.parse(userStr)
            setUserName(user.first_name || 'Guest')
        }
        fetchNotifications()
    }, [])

    const fetchNotifications = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/audit-trail/latest`)
            if (response.ok) {
                const data = await response.json()
                setNotifications(data)
            }
        } catch (error) {
            console.error('Failed to fetch notifications:', error)
        }
    }

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowDropdown(false)
            }
            if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
                setShowNotifications(false)
            }
        }

        if (showDropdown || showNotifications) {
            document.addEventListener('mousedown', handleClickOutside)
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [showDropdown, showNotifications])

    const handleNotificationClick = (notif: any) => {
        setShowNotifications(false)
        navigate('/settings/audit-trail', { state: { auditId: notif.transactionId, action: notif.action } })
    }

    const formatTime = (timestamp: string) => {
        const date = new Date(timestamp)
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }

    const handleLogout = async () => {
        const logId = localStorage.getItem('log_id')

        // Update logout time if log_id exists
        if (logId) {
            try {
                await fetch(`${API_BASE_URL}/userlogs/${logId}`, {
                    method: 'PUT',
                })
            } catch (error) {
                console.error('Failed to update logout time:', error)
            }
        }

        // Clear authentication data
        localStorage.removeItem('user')
        localStorage.removeItem('isAuthenticated')
        localStorage.removeItem('log_id')
        console.log('Logging out...')
        setShowDropdown(false)
        navigate('/login')
    }

    return (
        <div className="nav-container mb-3 mt-3 sticky-top p-2">
            <div className="row justify-content-end align-items-center">
                <div className="col-9">
                    <nav aria-label="breadcrumb" className="mb-1">
                        <ol className="breadcrumb mb-0">
                            <li className="breadcrumb-item">
                                <Link to="/dashboard" className="text-decoration-none text-muted small">
                                    Home
                                </Link>
                            </li>
                            {pathnames.map((value, index) => {
                                const last = index === pathnames.length - 1
                                const to = `/${pathnames.slice(0, index + 1).join('/')}`
                                const label = value.charAt(0).toUpperCase() + value.slice(1).replace(/-/g, ' ')

                                return last ? (
                                    <li key={to} className="breadcrumb-item active small text-success fw-medium" aria-current="page">
                                        {label}
                                    </li>
                                ) : (
                                    <li key={to} className="breadcrumb-item small">
                                        <Link to={to} className="text-decoration-none text-muted">
                                            {label}
                                        </Link>
                                    </li>
                                )
                            })}
                        </ol>
                    </nav>
                    <h5 className="fw-normal mb-0">
                        Hello <span className="text text-green bold">{userName}!</span> Welcome Back!
                    </h5>
                </div>
                <div className="col-3">
                    <div className="d-flex gap-3 justify-content-end">
                        <div className="position-relative">
                            <a href="#" className="icon-links black px-2 py-1">
                                <i className="bi bi-calendar"></i>
                            </a>
                        </div>
                        <div className="notification-wrapper" ref={notificationRef}>
                            <a
                                href="#"
                                className={`icon-links black ${showNotifications ? 'active' : ''} px-2 py-1 position-relative`}
                                onClick={(e) => {
                                    e.preventDefault()
                                    setShowNotifications(!showNotifications)
                                }}
                            >
                                <i className="bi bi-bell"></i>
                                {notifications.length > 0 && <span className="notification-badge">{notifications.length}</span>}
                            </a>
                            {showNotifications && (
                                <div className="dropdown-menu show notification-dropdown px-0">
                                    <div className="dropdown-header border-bottom px-3 py-2 d-flex justify-content-between align-items-center">
                                        <span className="fw-bold">Latest Activities</span>
                                        <span className="badge bg-success small">{notifications.length}</span>
                                    </div>
                                    <div className="notification-list px-0">
                                        {notifications.length === 0 ? (
                                            <div className="text-center py-3 text-muted small">No new notifications</div>
                                        ) : (
                                            notifications.map((notif, index) => (
                                                <button key={index} className="dropdown-item notification-item px-3 py-2" onClick={() => handleNotificationClick(notif)}>
                                                    <div className="d-flex flex-column gap-1">
                                                        <span className="small text-dark fw-medium">{notif.action}</span>
                                                        <div className="d-flex justify-content-between align-items-center w-100">
                                                            <span className="text-muted" style={{ fontSize: '10px' }}>
                                                                By {notif.actor}
                                                            </span>
                                                            <span className="text-muted" style={{ fontSize: '10px' }}>
                                                                {formatTime(notif.timestamp)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </button>
                                            ))
                                        )}
                                    </div>
                                    <div className="dropdown-footer text-center border-top py-2">
                                        <Link to="/settings/audit-trail" className="text-decoration-none small text-success fw-medium" onClick={() => setShowNotifications(false)}>
                                            View All Audit Trail
                                        </Link>
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="profile-dropdown" ref={dropdownRef}>
                            <img
                                src={Profile}
                                className="profile-img"
                                alt="Profile picture"
                                onClick={() => {
                                    console.log('Profile clicked, current state:', showNotifications)
                                    setShowDropdown(!showDropdown)
                                }}
                            />
                            {showDropdown && (
                                <div className="dropdown-menu show px-2">
                                    <button onClick={handleLogout} className="dropdown-item">
                                        <i className="bi bi-box-arrow-right"></i>
                                        <span>Logout</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Nav
