import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Profile from '../assets/sample-profile.png'

function Nav() {
    const [showDropdown, setShowDropdown] = useState(false)
    const [userName, setUserName] = useState('Guest')
    const navigate = useNavigate()
    const dropdownRef = useRef<HTMLDivElement>(null)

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
                await fetch(`http://localhost:3001/api/userlogs/${logId}`, {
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
                    <h4 className="fw-normal mb-0">
                        Hello <span className="text text-green bold">{userName}!</span> Welcome Back!
                    </h4>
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
