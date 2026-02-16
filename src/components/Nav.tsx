import { useState, useEffect, useRef } from 'react'
import { API_BASE_URL } from '../config/api'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import Profile from '../assets/sample-profile.png'

function Nav() {
    const [showDropdown, setShowDropdown] = useState(false)
    const [userName, setUserName] = useState('Guest')
    const navigate = useNavigate()
    const location = useLocation()
    const dropdownRef = useRef<HTMLDivElement>(null)

    const pathnames = location.pathname.split('/').filter((x) => x)

    useEffect(() => {
        const userStr = localStorage.getItem('user')
        if (userStr) {
            const user = JSON.parse(userStr)
            setUserName(user.first_name || 'Guest')
        }
    }, [])

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setShowDropdown(false)
            }
        }

        if (showDropdown) {
            document.addEventListener('mousedown', handleClickOutside)
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [showDropdown])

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
                        <a href="#" className="icon-links black">
                            <i className="bi bi-calendar"></i>
                        </a>
                        <a href="#" className="icon-links black">
                            <i className="bi bi-bell"></i>
                        </a>
                        <div className="profile-dropdown" ref={dropdownRef}>
                            <img
                                src={Profile}
                                className="profile-img"
                                alt="Profile picture"
                                onClick={() => {
                                    console.log('Profile clicked, current state:', showDropdown)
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
