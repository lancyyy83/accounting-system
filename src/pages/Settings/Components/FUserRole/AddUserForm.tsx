import { API_BASE_URL } from '../../../../config/api'
import { useState, useEffect } from 'react'
import SuccessModal from '../../../../components/SuccessModal'

interface UserFormData {
    username: string
    email: string
    first_name: string
    last_name: string
    birthdate: string
    access_level: string
    designation: string
    status: string
    sex: string
    company_id: string
    phone_number: string
    password: string
    confirmPassword: string
    branch_id: string
    dept_id: string
    reports_to_member_id: string
}

interface AddUserFormProps {
    onSuccess?: () => void
    onCancel?: () => void
}

function AddUserForm({ onSuccess, onCancel }: AddUserFormProps) {
    const [formData, setFormData] = useState<UserFormData>({
        username: '',
        email: '',
        first_name: '',
        last_name: '',
        birthdate: '',
        access_level: '3',
        designation: '',
        status: '1',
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

    const [errors, setErrors] = useState<Partial<UserFormData>>({})
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [showSuccessModal, setShowSuccessModal] = useState(false)

    useEffect(() => {
        const fetchBranchSpecificData = async () => {
            if (!formData.branch_id) return

            try {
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

        if (errors[name as keyof UserFormData]) {
            setErrors((prev) => ({ ...prev, [name]: '' }))
        }
    }

    const validateForm = (): boolean => {
        const newErrors: Partial<UserFormData> = {}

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
                throw new Error(errorData.details || 'Failed to create user')
            }

            const data = await response.json()
            console.log('User created:', data)

            setShowSuccessModal(true)
            setFormData({
                username: '',
                email: '',
                first_name: '',
                last_name: '',
                birthdate: '',
                access_level: '0',
                designation: '',
                status: '1',
                sex: 'M',
                company_id: '',
                phone_number: '',
                password: '',
                confirmPassword: '',
            })
        } catch (error) {
            console.error('Error creating user:', error)
            alert(error instanceof Error ? error.message : 'Failed to create user')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="settings-card p-4">
            <h4 className="text bold mb-4">Add New User</h4>

            <SuccessModal
                isOpen={showSuccessModal}
                onClose={() => {
                    setShowSuccessModal(false)
                    if (onSuccess) onSuccess()
                }}
                title="Success!"
                message="User account has been created successfully."
            />

            <form onSubmit={handleSubmit}>
                <div className="row">
                    {/* Username */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="username">Username *</label>
                            <input type="text" id="username" name="username" className={`form-control ${errors.username ? 'error' : ''}`} value={formData.username} onChange={handleChange} placeholder="Enter username" />
                            {errors.username && <span className="error-message">{errors.username}</span>}
                        </div>
                    </div>

                    {/* Email */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="email">Email *</label>
                            <input type="email" id="email" name="email" className={`form-control ${errors.email ? 'error' : ''}`} value={formData.email} onChange={handleChange} placeholder="Enter email" />
                            {errors.email && <span className="error-message">{errors.email}</span>}
                        </div>
                    </div>

                    {/* First Name */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="first_name">First Name *</label>
                            <input type="text" id="first_name" name="first_name" className={`form-control ${errors.first_name ? 'error' : ''}`} value={formData.first_name} onChange={handleChange} placeholder="Enter first name" />
                            {errors.first_name && <span className="error-message">{errors.first_name}</span>}
                        </div>
                    </div>

                    {/* Last Name */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="last_name">Last Name *</label>
                            <input type="text" id="last_name" name="last_name" className={`form-control ${errors.last_name ? 'error' : ''}`} value={formData.last_name} onChange={handleChange} placeholder="Enter last name" />
                            {errors.last_name && <span className="error-message">{errors.last_name}</span>}
                        </div>
                    </div>

                    {/* Birthdate */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="birthdate">Birthdate *</label>
                            <input type="date" id="birthdate" name="birthdate" className={`form-control ${errors.birthdate ? 'error' : ''}`} value={formData.birthdate} onChange={handleChange} />
                            {errors.birthdate && <span className="error-message">{errors.birthdate}</span>}
                        </div>
                    </div>

                    {/* Sex */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="sex">Sex *</label>
                            <select id="sex" name="sex" className="form-control" value={formData.sex} onChange={handleChange}>
                                <option value="M">Male</option>
                                <option value="F">Female</option>
                            </select>
                        </div>
                    </div>

                    {/* Company ID */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="company_id">Company ID *</label>
                            <input type="text" id="company_id" name="company_id" className={`form-control ${errors.company_id ? 'error' : ''}`} value={formData.company_id} onChange={handleChange} placeholder="Enter company ID" />
                            {errors.company_id && <span className="error-message">{errors.company_id}</span>}
                        </div>
                    </div>

                    {/* Phone Number */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="phone_number">Phone Number *</label>
                            <input type="text" id="phone_number" name="phone_number" className={`form-control ${errors.phone_number ? 'error' : ''}`} value={formData.phone_number} onChange={handleChange} placeholder="Enter phone number" />
                            {errors.phone_number && <span className="error-message">{errors.phone_number}</span>}
                        </div>
                    </div>

                    {/* Designation */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="designation">Designation *</label>
                            <input type="text" id="designation" name="designation" className={`form-control ${errors.designation ? 'error' : ''}`} value={formData.designation} onChange={handleChange} placeholder="Enter designation" />
                            {errors.designation && <span className="error-message">{errors.designation}</span>}
                        </div>
                    </div>

                    {/* Branch */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="branch_id">Branch *</label>
                            <select id="branch_id" name="branch_id" className={`form-control ${errors.branch_id ? 'error' : ''}`} value={formData.branch_id} onChange={handleChange}>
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

                    {/* Department */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="dept_id">Department *</label>
                            <select id="dept_id" name="dept_id" className={`form-control ${errors.dept_id ? 'error' : ''}`} value={formData.dept_id} onChange={handleChange}>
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

                    {/* Reports To */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="reports_to_member_id">Reports To *</label>
                            <select id="reports_to_member_id" name="reports_to_member_id" className={`form-control ${errors.reports_to_member_id ? 'error' : ''}`} value={formData.reports_to_member_id} onChange={handleChange}>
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

                    {/* Access Level */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="access_level">Access Level *</label>
                            <select id="access_level" name="access_level" className="form-control" value={formData.access_level} onChange={handleChange}>
                                <option value="0">Level 0 - Admin</option>
                                <option value="1">Level 1 - Approver</option>
                                <option value="2">Level 2 - Verifier</option>
                                <option value="3">Level 3 - Encoder</option>
                            </select>
                        </div>
                    </div>

                    {/* Status */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="status">Status *</label>
                            <select id="status" name="status" className="form-control" value={formData.status} onChange={handleChange}>
                                <option value="1">Active</option>
                                <option value="0">Inactive</option>
                            </select>
                        </div>
                    </div>

                    {/* Password */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="password">Password *</label>
                            <input type="password" id="password" name="password" className={`form-control ${errors.password ? 'error' : ''}`} value={formData.password} onChange={handleChange} placeholder="Enter password (min 8 characters)" />
                            {errors.password && <span className="error-message">{errors.password}</span>}
                        </div>
                    </div>

                    {/* Confirm Password */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="confirmPassword">Confirm Password *</label>
                            <input type="password" id="confirmPassword" name="confirmPassword" className={`form-control ${errors.confirmPassword ? 'error' : ''}`} value={formData.confirmPassword} onChange={handleChange} placeholder="Confirm password" />
                            {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
                        </div>
                    </div>
                </div>

                <div className="form-actions mt-4">
                    <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                        {isSubmitting ? 'Creating...' : 'Create User'}
                    </button>
                    {onCancel && (
                        <button type="button" className="btn btn-outline-primary" onClick={onCancel}>
                            Cancel
                        </button>
                    )}
                </div>
            </form>
        </div>
    )
}

export default AddUserForm
