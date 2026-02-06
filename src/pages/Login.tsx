import { motion } from 'framer-motion'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function Login() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [passwordError, setPasswordError] = useState('')
    const navigate = useNavigate()

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()

        // Validate password
        if (password.length < 8) {
            setPasswordError('Password must be at least 8 characters long')
            return
        }

        setPasswordError('')
        console.log('Login attempt:', { email, password })
        // Navigate to dashboard on successful login
        navigate('/dashboard')
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
        >
            <div className="login-main-container">
                <div className="container">
                    <div className="row justify-content-center align-items-center h-100">
                        <div className="col-md-6 col-lg-4">
                            <div className="login-form-container">
                                <h2 className="login-title">
                                    Accounting System
                                </h2>
                                <form
                                    onSubmit={handleSubmit}
                                    className="login-form"
                                >
                                    <div className="form-group">
                                        <label htmlFor="email">Email</label>
                                        <input
                                            type="email"
                                            id="email"
                                            className="form-control"
                                            placeholder="Enter your email"
                                            value={email}
                                            onChange={(e) =>
                                                setEmail(e.target.value)
                                            }
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label htmlFor="password">
                                            Password
                                        </label>
                                        <input
                                            type="password"
                                            id="password"
                                            className={`form-control ${passwordError ? 'error' : ''}`}
                                            placeholder="Enter your password"
                                            value={password}
                                            onChange={(e) => {
                                                setPassword(e.target.value)
                                                if (passwordError)
                                                    setPasswordError('')
                                            }}
                                            required
                                            minLength={8}
                                        />
                                        {passwordError && (
                                            <span className="error-message">
                                                {passwordError}
                                            </span>
                                        )}
                                    </div>
                                    <button
                                        type="submit"
                                        className="btn btn-primary btn-login"
                                    >
                                        Login
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    )
}

export default Login
