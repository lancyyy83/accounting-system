import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { API_BASE_URL } from '../config/api'
import SuccessModal from '../components/SuccessModal'

function Signup() {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        first_name: '',
        last_name: '',
        birthdate: '',
        access_level: '3', // Default to Encoder for self-signup
        designation: '',
        status: '2', // Pending Approval
        sex: 'M',
        company_id: '',
        phone_number: '',
        password: '',
        confirmPassword: '',
        branch_id: '',
        dept_id: '',
        reports_to_member_id: '',
    })

    const [branches, setBranches] = useState<any[]>([])
    const [departments, setDepartments] = useState<any[]>([])
    const [approvers, setApprovers] = useState<any[]>([])
    const [errors, setErrors] = useState<Partial<typeof formData>>({})
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [showSuccessModal, setShowSuccessModal] = useState(false)
    const navigate = useNavigate()

    useEffect(() => {
        const fetchMetadata = async () => {
            try {
                const [branchesRes, deptsRes, membersRes] = await Promise.all([fetch(`${API_BASE_URL}/branches`), fetch(`${API_BASE_URL}/departments`), fetch(`${API_BASE_URL}/org-structure/members`)])
                const branchesData = await branchesRes.json()
                const deptsData = await deptsRes.json()
                const membersData = await membersRes.json()

                setBranches(Array.isArray(branchesData) ? branchesData.filter((b: any) => Number(b.status) === 1) : [])
                setDepartments(Array.isArray(deptsData) ? deptsData.filter((d: any) => Number(d.status) === 1) : [])
                setApprovers(Array.isArray(membersData) ? membersData.filter((m: any) => Number(m.status) === 1) : [])
            } catch (error) {
                console.error('Error fetching metadata:', error)
            }
        }
        fetchMetadata()
    }, [])

    useEffect(() => {
        const fetchBranchSpecificData = async () => {
            if (!formData.branch_id) {
                // If no branch, fetch all active departments (default behavior)
                try {
                    const deptsRes = await fetch(`${API_BASE_URL}/departments`)
                    const deptsData = await deptsRes.json()
                    setDepartments(Array.isArray(deptsData) ? deptsData.filter((d: any) => Number(d.status) === 1) : [])
                } catch (error) {
                    console.error('Error fetching departments:', error)
                }
                return
            }

            try {
                // Fetch departments available in this branch (those with budget allocations)
                const deptResponse = await fetch(`${API_BASE_URL}/budget-monitoring/departments-by-fund?branchId=${formData.branch_id}`)
                if (deptResponse.ok) {
                    const deptData = await deptResponse.json()
                    setDepartments(deptData)
                }
            } catch (error) {
                console.error('Error fetching branch-specific departments:', error)
            }
        }

        fetchBranchSpecificData()
    }, [formData.branch_id])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))

        // Clear dependent fields if branch changes
        if (name === 'branch_id') {
            setFormData((prev) => ({ ...prev, reports_to_member_id: '', dept_id: '' }))
        }

        if (errors[name as keyof typeof formData]) {
            setErrors((prev) => ({ ...prev, [name]: '' }))
        }
    }

    const validateForm = (): boolean => {
        const newErrors: Partial<typeof formData> = {}

        if (!formData.username.trim()) newErrors.username = 'Username is required'
        if (!formData.email.trim()) newErrors.email = 'Email is required'
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Invalid email format'
        if (!formData.first_name.trim()) newErrors.first_name = 'First name is required'
        if (!formData.last_name.trim()) newErrors.last_name = 'Last name is required'
        if (!formData.birthdate) newErrors.birthdate = 'Birthdate is required'
        if (!formData.company_id.trim()) newErrors.company_id = 'Company ID is required'
        if (!formData.phone_number.trim()) newErrors.phone_number = 'Phone number is required'
        if (!formData.designation.trim()) newErrors.designation = 'Designation is required'
        if (!formData.branch_id) newErrors.branch_id = 'Branch is required'
        if (!formData.dept_id) newErrors.dept_id = 'Department is required'
        if (!formData.reports_to_member_id) newErrors.reports_to_member_id = 'Reporting manager is required'
        if (!formData.password) newErrors.password = 'Password is required'
        else if (formData.password.length < 8) newErrors.password = 'Password must be at least 8 characters'
        if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match'

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!validateForm()) return

        setIsSubmitting(true)

        try {
            const response = await fetch(`${API_BASE_URL}/users`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...formData,
                    access_level: parseInt(formData.access_level),
                    status: parseInt(formData.status),
                    reports_to_member_id: formData.reports_to_member_id ? parseInt(formData.reports_to_member_id) : null,
                }),
            })

            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.details || 'Failed to create account')
            }

            setShowSuccessModal(true)
        } catch (error) {
            console.error('Signup error:', error)
            alert(error instanceof Error ? error.message : 'Failed to create account')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.3 }}>
            <div className="login-main-container py-5">
                <div className="container">
                    <div className="row justify-content-center">
                        <div className="col-lg-8">
                            <div className="login-form-container">
                                <h2 className="login-title mb-4">Create Account</h2>
                                <p className="text-center text-muted mb-4">Register your details to access the system. Your account will require administrator approval.</p>

                                <SuccessModal isOpen={showSuccessModal} onClose={() => navigate('/login')} title="Registration Successful!" message="Your account has been created and is now pending administrator approval." />

                                <form onSubmit={handleSubmit}>
                                    <div className="row">
                                        <div className="col-md-6 mb-3">
                                            <div className="form-group mb-0">
                                                <label>Username *</label>
                                                <input type="text" name="username" className={`form-control ${errors.username ? 'error' : ''}`} value={formData.username} onChange={handleChange} placeholder="Username" />
                                                {errors.username && <span className="error-message">{errors.username}</span>}
                                            </div>
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <div className="form-group mb-0">
                                                <label>Email Address *</label>
                                                <input type="email" name="email" className={`form-control ${errors.email ? 'error' : ''}`} value={formData.email} onChange={handleChange} placeholder="email@example.com" />
                                                {errors.email && <span className="error-message">{errors.email}</span>}
                                            </div>
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <div className="form-group mb-0">
                                                <label>First Name *</label>
                                                <input type="text" name="first_name" className={`form-control ${errors.first_name ? 'error' : ''}`} value={formData.first_name} onChange={handleChange} />
                                                {errors.first_name && <span className="error-message">{errors.first_name}</span>}
                                            </div>
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <div className="form-group mb-0">
                                                <label>Last Name *</label>
                                                <input type="text" name="last_name" className={`form-control ${errors.last_name ? 'error' : ''}`} value={formData.last_name} onChange={handleChange} />
                                                {errors.last_name && <span className="error-message">{errors.last_name}</span>}
                                            </div>
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <div className="form-group mb-0">
                                                <label>Birthdate *</label>
                                                <input type="date" name="birthdate" className={`form-control ${errors.birthdate ? 'error' : ''}`} value={formData.birthdate} onChange={handleChange} />
                                                {errors.birthdate && <span className="error-message">{errors.birthdate}</span>}
                                            </div>
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <div className="form-group mb-0">
                                                <label>Sex *</label>
                                                <select name="sex" className="form-control" value={formData.sex} onChange={handleChange}>
                                                    <option value="M">Male</option>
                                                    <option value="F">Female</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <div className="form-group mb-0">
                                                <label>Company ID *</label>
                                                <input type="text" name="company_id" className={`form-control ${errors.company_id ? 'error' : ''}`} value={formData.company_id} onChange={handleChange} placeholder="Company Identification" />
                                                {errors.company_id && <span className="error-message">{errors.company_id}</span>}
                                            </div>
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <div className="form-group mb-0">
                                                <label>Phone Number *</label>
                                                <input type="text" name="phone_number" className={`form-control ${errors.phone_number ? 'error' : ''}`} value={formData.phone_number} onChange={handleChange} placeholder="09XXXXXXXXX" />
                                                {errors.phone_number && <span className="error-message">{errors.phone_number}</span>}
                                            </div>
                                        </div>
                                        <div className="col-12 mb-3">
                                            <div className="form-group mb-0">
                                                <label>Designation *</label>
                                                <input type="text" name="designation" className={`form-control ${errors.designation ? 'error' : ''}`} value={formData.designation} onChange={handleChange} placeholder="Position/Designation" />
                                                {errors.designation && <span className="error-message">{errors.designation}</span>}
                                            </div>
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <div className="form-group mb-0">
                                                <label>Branch *</label>
                                                <select name="branch_id" className={`form-control ${errors.branch_id ? 'error' : ''}`} value={formData.branch_id} onChange={handleChange}>
                                                    <option value="">Select Branch</option>
                                                    {branches.map((b) => (
                                                        <option key={b.branch_id} value={b.branch_id}>
                                                            {b.branch_name}
                                                        </option>
                                                    ))}
                                                </select>
                                                {errors.branch_id && <span className="error-message">{errors.branch_id}</span>}
                                            </div>
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <div className="form-group mb-0">
                                                <label>Department *</label>
                                                <select name="dept_id" className={`form-control ${errors.dept_id ? 'error' : ''}`} value={formData.dept_id} onChange={handleChange}>
                                                    <option value="">Select Department</option>
                                                    {departments.map((d) => (
                                                        <option key={d.dept_id} value={d.dept_id}>
                                                            {d.dept_name}
                                                        </option>
                                                    ))}
                                                </select>
                                                {errors.dept_id && <span className="error-message">{errors.dept_id}</span>}
                                            </div>
                                        </div>
                                        <div className="col-12 mb-3">
                                            <div className="form-group mb-0">
                                                <label>Reports To *</label>
                                                <select name="reports_to_member_id" className={`form-control ${errors.reports_to_member_id ? 'error' : ''}`} value={formData.reports_to_member_id} onChange={handleChange}>
                                                    <option value="">Select Supervisor/Manager</option>
                                                    {approvers
                                                        .filter((m) => !formData.branch_id || String(m.branch_id) === String(formData.branch_id))
                                                        .map((m) => (
                                                            <option key={m.member_id} value={m.member_id}>
                                                                {m.full_name} ({m.position_title})
                                                            </option>
                                                        ))}
                                                </select>
                                                {errors.reports_to_member_id && <span className="error-message">{errors.reports_to_member_id}</span>}
                                            </div>
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <div className="form-group mb-0">
                                                <label>Password *</label>
                                                <input type="password" name="password" className={`form-control ${errors.password ? 'error' : ''}`} value={formData.password} onChange={handleChange} placeholder="Min. 8 characters" />
                                                {errors.password && <span className="error-message">{errors.password}</span>}
                                            </div>
                                        </div>
                                        <div className="col-md-6 mb-3">
                                            <div className="form-group mb-0">
                                                <label>Confirm Password *</label>
                                                <input type="password" name="confirmPassword" className={`form-control ${errors.confirmPassword ? 'error' : ''}`} value={formData.confirmPassword} onChange={handleChange} />
                                                {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-4">
                                        <button type="submit" className="btn btn-primary w-100 py-3" disabled={isSubmitting}>
                                            {isSubmitting ? 'Processing...' : 'Register'}
                                        </button>
                                        <div className="text-center mt-3">
                                            <span className="text-muted small">Already have an account? </span>
                                            <Link to="/login" className="text-decoration-none small fw-bold" style={{ color: '#6fab23' }}>
                                                Login here
                                            </Link>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    )
}

export default Signup
