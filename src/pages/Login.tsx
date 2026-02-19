import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { API_BASE_URL } from '../config/api'

function Login() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [passwordError, setPasswordError] = useState('')
    const navigate = useNavigate()

    // Redirect if already authenticated
    useEffect(() => {
        const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true'
        if (isAuthenticated) {
            navigate('/dashboard', { replace: true })
        }
    }, [navigate])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        // Validate password
        if (password.length < 8) {
            setPasswordError('Password must be at least 8 characters long')
            return
        }

        setPasswordError('')

        try {
            const response = await fetch(`${API_BASE_URL}/users/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            })

            if (!response.ok) {
                const errorData = await response.json()
                setPasswordError(errorData.error || 'Login failed')
                return
            }

            const data = await response.json()
            console.log('Login successful:', data)

            // Create login log entry
            try {
                const logResponse = await fetch(`${API_BASE_URL}/userlogs`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ user_id: data.user.user_id }),
                })

                if (logResponse.ok) {
                    const logData = await logResponse.json()
                    localStorage.setItem('log_id', logData.log_id)
                }
            } catch (logError) {
                console.error('Failed to create login log:', logError)
            }

            // Store user data in localStorage
            localStorage.setItem('user', JSON.stringify(data.user))
            localStorage.setItem('isAuthenticated', 'true')

            try {
                const accessResponse = await fetch(`${API_BASE_URL}/users/access-policy`)
                if (accessResponse.ok) {
                    const accessPolicy = await accessResponse.json()
                    localStorage.setItem('accessPolicy', JSON.stringify(accessPolicy))
                }
            } catch (accessError) {
                console.error('Failed to fetch access policy:', accessError)
            }

            // Navigate to dashboard on successful login
            navigate('/dashboard')
        } catch (error) {
            console.error('Login error:', error)
            setPasswordError('Network error. Please try again.')
        }
    }

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
            <div className="login-main-container">
                <div className="container">
                    <div className="row justify-content-center align-items-center h-100">
                        <div className="col-md-6 col-lg-4">
                            <div className="login-form-container">
                                <h2 className="login-title">Accounting System</h2>
                                <form onSubmit={handleSubmit} className="login-form">
                                    <div className="form-group">
                                        <label htmlFor="email">Email</label>
                                        <input type="email" id="email" className="form-control" placeholder="Enter your email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="password">Password</label>
                                        <input
                                            type="password"
                                            id="password"
                                            className={`form-control ${passwordError ? 'error' : ''}`}
                                            placeholder="Enter your password"
                                            value={password}
                                            onChange={(e) => {
                                                setPassword(e.target.value)
                                                if (passwordError) setPasswordError('')
                                            }}
                                            required
                                            minLength={8}
                                        />
                                        {passwordError && <span className="error-message">{passwordError}</span>}
                                    </div>
                                    <button type="submit" className="btn btn-primary btn-login">
                                        Login
                                    </button>
                                </form>
                                <div className="text-center mt-3">
                                    <span className="text-muted small">Don't have an account? </span>
                                    <Link to="/signup" className="text-decoration-none small fw-bold" style={{ color: '#6fab23' }}>
                                        Sign up here
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    )
}

export default Login
