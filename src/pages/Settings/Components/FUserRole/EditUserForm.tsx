import { API_BASE_URL } from '../../../../config/api'
import { useState, useEffect } from 'react'
import SuccessModal from '../../../../components/SuccessModal'
import FailedModal from '../../../../components/FailedModal'

export interface User {
    user_id: number
    username: string
    email: string
    first_name: string
    last_name: string
    birthdate: string
    contact_number: string
    access_level: number
    designation: string
    status: number
    sex: string
    company_id: string
    phone_number: string
    branch_id?: string
    dept_id?: string
    member_id?: number
    reports_to_member_id?: number
    signatory_type?: string | null
}

interface EditUserFormProps {
    user: User
    onSuccess?: () => void
    onCancel: () => void
    isOrgMode?: boolean
}

function EditUserForm({ user, onSuccess, onCancel, isOrgMode = false }: EditUserFormProps) {
    const [formData, setFormData] = useState({
        username: user.username,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        birthdate: user.birthdate,
        contact_number: user.contact_number,
        access_level: user.access_level.toString(),
        designation: user.designation,
        status: user.status.toString(),
        sex: user.sex,
        company_id: user.company_id || '',
        phone_number: user.phone_number || '',
        branch_id: user.branch_id || '',
        dept_id: user.dept_id || '',
        reports_to_member_id: user.reports_to_member_id?.toString() || '',
        signatory_type: user.signatory_type || '',
        password: '',
        confirmPassword: '',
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

                setBranches(Array.isArray(branchesData) ? branchesData : [])
                setDepartments(Array.isArray(deptsData) ? deptsData : [])
                setApprovers(Array.isArray(membersData) ? membersData.filter((m: any) => Number(m.status) === 1 && m.member_id !== user.member_id) : [])
            } catch (error) {
                console.error('Error fetching metadata:', error)
            }
        }
        fetchMetadata()
    }, [user.member_id])

    const [errors, setErrors] = useState<Partial<typeof formData>>({})
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [showSuccessModal, setShowSuccessModal] = useState(false)
    const [showFailedModal, setShowFailedModal] = useState(false)
    const [failedMessage, setFailedMessage] = useState('')

    useEffect(() => {
        setFormData({
            username: user.username,
            email: user.email,
            first_name: user.first_name,
            last_name: user.last_name,
            birthdate: user.birthdate,
            contact_number: user.contact_number,
            access_level: user.access_level.toString(),
            designation: user.designation,
            status: user.status.toString(),
            sex: user.sex,
            company_id: user.company_id || '',
            phone_number: user.phone_number || '',
            branch_id: user.branch_id || '',
            dept_id: user.dept_id || '',
            reports_to_member_id: user.reports_to_member_id?.toString() || '',
            signatory_type: user.signatory_type || '',
            password: '',
            confirmPassword: '',
        })
    }, [user])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target

        // Logic for Signatory Type Change
        if (name === 'signatory_type') {
            if (value && value !== user.signatory_type) {
                if (!window.confirm('Are you sure you want to change the current assigned official for this section?')) {
                    return
                }
            }
        }

        // Logic for Branch Change
        if (name === 'branch_id') {
            if (value !== user.branch_id) {
                // Check if others report to this person
                const hasSubordinates = approvers.some(m => m.reports_to_member_id === user.member_id)
                if (hasSubordinates) {
                    if (!window.confirm('Someone is assigned or reporting to this person. Are you sure you want to move them to another branch?')) {
                        return
                    }
                }

                // Check if they are currently assigned to a signatory role
                if (user.signatory_type) {
                    if (!window.confirm('This person is currently assigned to a signatory role. Moving them to another branch will clear this assignment. Are you sure you want to proceed?')) {
                        return
                    }
                }
                
                // Clear dependent fields if branch changes
                setFormData((prev) => ({ ...prev, [name]: value, reports_to_member_id: '', dept_id: '', signatory_type: '' }))
                return
            }
        }

        // Logic for Status Change
        if (name === 'status' && value === '0' && user.status !== 0) {
            // Check if others report to this person
            const hasSubordinates = approvers.some(m => m.reports_to_member_id === user.member_id)
            if (hasSubordinates) {
                if (!window.confirm('Someone is assigned or reporting to this person. Making them inactive will remove them as their supervisor. Are you sure you want to proceed?')) {
                    return
                }
            }

            // Check if they are currently assigned to a signatory role
            if (user.signatory_type) {
                if (!window.confirm('This person is currently assigned to a signatory role. Making them inactive will clear this assignment. Are you sure you want to proceed?')) {
                    return
                }
            }
        }

        setFormData((prev) => ({ ...prev, [name]: value }))

        if (errors[name as keyof typeof formData]) {
            setErrors((prev) => ({ ...prev, [name]: '' }))
        }
    }

    const calculateAge = (birthdate: string): number | null => {
        if (!birthdate) return null
        const today = new Date()
        const birthDate = new Date(birthdate)
        let age = today.getFullYear() - birthDate.getFullYear()
        const monthDiff = today.getMonth() - birthDate.getMonth()
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--
        }
        return age >= 0 ? age : null
    }

    const validateForm = (): boolean => {
        const newErrors: Partial<typeof formData> = {}

        if (!isOrgMode) {
            if (!formData.username.trim()) newErrors.username = 'Username is required'
            if (!formData.email.trim()) newErrors.email = 'Email is required'
            else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Invalid email format'
            if (!formData.birthdate) newErrors.birthdate = 'Birthdate is required'
            if (!formData.company_id.trim()) newErrors.company_id = 'Company ID is required'
            if (!formData.phone_number.trim()) newErrors.phone_number = 'Phone number is required'
        }

        if (!formData.first_name.trim()) newErrors.first_name = 'First name is required'
        if (!formData.last_name.trim()) newErrors.last_name = 'Last name is required'
        if (!formData.branch_id) newErrors.branch_id = 'Branch is required'
        if (!formData.dept_id) newErrors.dept_id = 'Department is required'
        if (!formData.reports_to_member_id) newErrors.reports_to_member_id = 'Reporting manager is required'
        if (!formData.designation.trim()) newErrors.designation = 'Designation is required'

        // Validate password only if provided and not in org mode
        if (!isOrgMode && formData.password && formData.password.length < 8) {
            newErrors.password = 'Password must be at least 8 characters'
        }
        if (!isOrgMode && formData.password && formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!validateForm()) return

        setIsSubmitting(true)

        try {
            const response = await fetch(`${API_BASE_URL}/users/${user.user_id}`, {
                method: 'PUT',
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
                throw new Error(errorData.details || 'Failed to update user')
            }

            const data = await response.json()
            console.log('User updated:', data)

            setShowSuccessModal(true)
        } catch (error) {
            console.error('Error updating user:', error)

            let message = 'Failed to update user.'

            if (error instanceof Error) {
                if (error.message.includes('users_company_id_unique')) {
                    message = 'Company ID already exists. Please use a different Company ID.'
                } else if (error.message.includes('users_email_unique')) {
                    message = 'Email already exists. Please use a different email address.'
                } else if (error.message.includes('users_username_unique')) {
                    message = 'Username already exists. Please choose another username.'
                } else {
                    message = error.message
                }
            }

            setFailedMessage(message)
            setShowFailedModal(true)
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="settings-card p-4">
            <h4 className="text bold mb-4">Edit User</h4>

            <SuccessModal
                isOpen={showSuccessModal}
                onClose={() => {
                    setShowSuccessModal(false)
                    if (onSuccess) onSuccess()
                }}
                title="Success!"
                message="User account has been updated successfully."
            />

            <FailedModal
                isOpen={showFailedModal}
                onClose={() => setShowFailedModal(false)}
                title="Update Failed"
                message={failedMessage}
            />

            <form onSubmit={handleSubmit}>
                <div className="row">
                    {!isOrgMode && (
                        <>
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
                        </>
                    )}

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

                    {!isOrgMode && (
                        <>
                            {/* Birthdate */}
                            <div className="col-md-6">
                                <div className="form-group">
                                    <label htmlFor="birthdate">Birthdate *</label>
                                    <div className="d-flex gap-2 align-items-end">
                                        <div className="flex-grow-1">
                                            <input type="date" id="birthdate" name="birthdate" className={`form-control ${errors.birthdate ? 'error' : ''}`} value={formData.birthdate} onChange={handleChange} />
                                            {errors.birthdate && <span className="error-message">{errors.birthdate}</span>}
                                        </div>
                                        {formData.birthdate && calculateAge(formData.birthdate) !== null && (
                                            <div className="badge" style={{ backgroundColor: 'rgba(107, 171, 35, 0.15)', color: '#4a6b1a', whiteSpace: 'nowrap', padding: '0.5rem 0.75rem', borderRadius: '12px', fontWeight: 600 }}>
                                                Age: {calculateAge(formData.birthdate)}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Contact Number */}
                            <div className="col-md-6">
                                <div className="form-group">
                                    <label htmlFor="contact_number">Contact Number</label>
                                    <input type="text" id="contact_number" name="contact_number" className={`form-control ${errors.contact_number ? 'error' : ''}`} value={formData.contact_number} onChange={handleChange} placeholder="Enter contact number" />
                                    {errors.contact_number && <span className="error-message">{errors.contact_number}</span>}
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
                        </>
                    )}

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
                                {branches
                                    .filter((b) => b.status === 1 || b.branch_id === formData.branch_id)
                                    .map((b) => (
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
                                {departments
                                    .filter((d) => d.status === 1 || d.dept_id === formData.dept_id)
                                    .map((d) => (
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

                    {isOrgMode && (
                        <div className="col-md-6">
                            <div className="form-group">
                                <label htmlFor="signatory_type">Office Signatory</label>
                                <select id="signatory_type" name="signatory_type" className="form-control" value={formData.signatory_type} onChange={handleChange}>
                                    <option value="">None</option>
                                    <option value="section_a">
                                        Section A (Budget/Accounting) 
                                        {branches.find(b => String(b.branch_id) === String(formData.branch_id))?.section_a_name && 
                                         ` - Current: ${branches.find(b => String(b.branch_id) === String(formData.branch_id))?.section_a_name}`}
                                    </option>
                                    <option value="section_b">
                                        Section B (Cashier/Treasury)
                                        {branches.find(b => String(b.branch_id) === String(formData.branch_id))?.section_b_name && 
                                         ` - Current: ${branches.find(b => String(b.branch_id) === String(formData.branch_id))?.section_b_name}`}
                                    </option>
                                    <option value="section_c">
                                        Section C (Head of Office)
                                        {branches.find(b => String(b.branch_id) === String(formData.branch_id))?.section_c_name && 
                                         ` - Current: ${branches.find(b => String(b.branch_id) === String(formData.branch_id))?.section_c_name}`}
                                    </option>
                                </select>
                            </div>
                        </div>
                    )}

                    {!isOrgMode && (
                        /* Access Level */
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
                    )}

                    {/* Status */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="status">Status *</label>
                            <select id="status" name="status" className="form-control" value={formData.status} onChange={handleChange}>
                                <option value="1">Active</option>
                                <option value="2">Pending Approval</option>
                                <option value="0">Inactive</option>
                            </select>
                        </div>
                    </div>

                    {!isOrgMode && (
                        <>
                            {/* Password */}
                            <div className="col-md-6">
                                <div className="form-group">
                                    <label htmlFor="password">New Password (optional)</label>
                                    <input type="password" id="password" name="password" className={`form-control ${errors.password ? 'error' : ''}`} value={formData.password} onChange={handleChange} placeholder="Leave blank to keep current password" />
                                    {errors.password && <span className="error-message">{errors.password}</span>}
                                </div>
                            </div>

                            {/* Confirm Password */}
                            <div className="col-md-6">
                                <div className="form-group">
                                    <label htmlFor="confirmPassword">Confirm New Password</label>
                                    <input type="password" id="confirmPassword" name="confirmPassword" className={`form-control ${errors.confirmPassword ? 'error' : ''}`} value={formData.confirmPassword} onChange={handleChange} placeholder="Confirm new password" />
                                    {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
                                </div>
                            </div>
                        </>
                    )}
                </div>

                <div className="form-actions mt-4">
                    <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                        {isSubmitting ? 'Updating...' : 'Update User'}
                    </button>
                    <button type="button" className="btn btn-outline-primary" onClick={onCancel}>
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    )
}

export default EditUserForm
