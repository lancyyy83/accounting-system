import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Profile from '../assets/sample-profile.png'

function Nav() {
    const [showDropdown, setShowDropdown] = useState(false)
    const navigate = useNavigate()
    const dropdownRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target as Node)
            ) {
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

    const handleLogout = () => {
        // Add any logout logic here (clear tokens, etc.)
        console.log('Logging out...')
        setShowDropdown(false)
        navigate('/login')
    }

    return (
        <div className="nav-container mb-3 mt-3 sticky-top p-2">
            <div className="row justify-content-end align-items-center">
                <div className="col-9">
                    <h4 className="fw-normal mb-0">
                        Hello{' '}
                        <span className="text text-green bold">Alex!</span>{' '}
                        Welcome Back!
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
                                    console.log(
                                        'Profile clicked, current state:',
                                        showDropdown,
                                    )
                                    setShowDropdown(!showDropdown)
                                }}
                            />
                            {showDropdown && (
                                <div className="dropdown-menu show px-2">
                                    <button
                                        onClick={handleLogout}
                                        className="dropdown-item"
                                    >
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
