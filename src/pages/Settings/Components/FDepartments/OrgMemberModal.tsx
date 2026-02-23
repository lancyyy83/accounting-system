import { useState, useEffect } from 'react'
import { API_BASE_URL } from '../../../../config/api'

interface OrgMember {
    member_id?: number
    full_name: string
    position_title: string
    reports_to_member_id: number | null
    branch_id?: string | null
    user_id?: number | null
}

interface User {
    user_id: number
    first_name: string
    last_name: string
    designation: string
    branch_id?: string
}

interface OrgMemberModalProps {
    show: boolean
    onClose: () => void
    onSave: (member: OrgMember) => void
    allMembers: OrgMember[]
    editData?: OrgMember | null
}

function OrgMemberModal({ show, onClose, onSave, allMembers, editData }: OrgMemberModalProps) {
    const [formData, setFormData] = useState<OrgMember>({
        full_name: '',
        position_title: '',
        reports_to_member_id: null,
        branch_id: null,
        user_id: null,
    })
    const [users, setUsers] = useState<User[]>([])
    const [branches, setBranches] = useState<any[]>([])

    // Fetch users and branches when modal opens
    useEffect(() => {
        if (show) {
            fetchUsers()
            fetchBranches()
        }
    }, [show])

    const fetchBranches = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/branches`)
            const data = await response.json()
            setBranches(Array.isArray(data) ? data : [])
        } catch (error) {
            console.error('Failed to fetch branches:', error)
        }
    }

    const fetchUsers = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/users`)
            if (response.ok) {
                const data = await response.json()
                setUsers(data)
            }
        } catch (error) {
            console.error('Failed to fetch users:', error)
        }
    }

    const handleUserSelect = (userId: string) => {
        if (!userId) {
            setFormData(prev => ({ ...prev, user_id: null }))
            return
        }
        const user = users.find((u) => u.user_id === Number(userId))
        if (user) {
            setFormData((prev) => ({
                ...prev,
                full_name: `${user.first_name} ${user.last_name}`,
                position_title: user.designation || prev.position_title,
                branch_id: user.branch_id || prev.branch_id,
                user_id: user.user_id
            }))
        }
    }

    // Update form when modal opens or edit data changes
    useEffect(() => {
        if (show) {
            if (editData) {
                setFormData({
                    member_id: editData.member_id,
                    full_name: editData.full_name || '',
                    position_title: editData.position_title || '',
                    reports_to_member_id: editData.reports_to_member_id,
                    branch_id: editData.branch_id || null,
                    user_id: editData.user_id || null,
                })
            } else {
                setFormData({
                    full_name: '',
                    position_title: '',
                    reports_to_member_id: null,
                    branch_id: null,
                    user_id: null,
                })
            }
        }
    }, [editData, show])

    if (!show) return null

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onClose()
        }
    }

    return (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }} onClick={handleBackdropClick}>
            <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
                <div className="modal-content shadow-lg border-0">
                    <div className="modal-header modern-header">
                        <h5 className="modal-title fw-bold">{editData ? 'Edit Position' : 'Add New Position'}</h5>
                        <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
                    </div>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault()
                            onSave(formData)
                        }}
                    >
                        <div className="modal-body p-4">
                            <div className="mb-4">
                                <label className="form-label fw-semibold">Link to System User (Optional)</label>
                                <select className="form-select" onChange={(e) => handleUserSelect(e.target.value)} value="">
                                    <option value="">-- Select a Registered User --</option>
                                    {users.map((u) => (
                                        <option key={u.user_id} value={u.user_id}>
                                            {u.first_name} {u.last_name} ({u.designation || 'No Designation'})
                                        </option>
                                    ))}
                                </select>
                                <small className="text-muted d-block mt-1">Selecting a user will automatically populate the name and position fields below.</small>
                            </div>

                            <hr className="my-4 text-muted opacity-25" />

                            <div className="mb-3">
                                <label className="form-label fw-semibold">Full Name / Person Name</label>
                                <input type="text" className="form-control" value={formData.full_name} onChange={(e) => setFormData((prev) => ({ ...prev, full_name: e.target.value }))} placeholder="e.g. Mark Davis" required />
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold">Branch Assignment</label>
                                <select 
                                    className="form-select" 
                                    value={formData.branch_id || ''} 
                                    onChange={(e) => setFormData(prev => ({ ...prev, branch_id: e.target.value || null }))}
                                    required
                                >
                                    <option value="">-- Select Branch --</option>
                                    {branches.map(b => (
                                        <option key={b.branch_id} value={b.branch_id}>{b.branch_name}</option>
                                    ))}
                                </select>
                                <small className="text-muted">Determines which branch hierarchy this position appears in.</small>
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold">Position Title</label>
                                <input type="text" className="form-control" value={formData.position_title} onChange={(e) => setFormData((prev) => ({ ...prev, position_title: e.target.value }))} placeholder="e.g. CEO, Manager, Worker" required />
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold">Reports To (Parent Position)</label>
                                <select className="form-select" value={formData.reports_to_member_id || ''} onChange={(e) => setFormData((prev) => ({ ...prev, reports_to_member_id: e.target.value ? Number(e.target.value) : null }))}>
                                    <option value="">None (Top Level)</option>
                                    {allMembers
                                        .filter((m) => m.member_id !== editData?.member_id)
                                        .filter((m) => !formData.branch_id || !m.branch_id || m.branch_id === formData.branch_id)
                                        .map((member) => (
                                            <option key={member.member_id} value={member.member_id}>
                                                {member.full_name} ({member.position_title})
                                            </option>
                                        ))}
                                </select>
                            </div>
                        </div>
                        <div className="modal-footer border-0">
                            <button type="button" className="btn btn-outline-secondary px-4" onClick={onClose}>
                                Cancel
                            </button>
                            <button type="submit" className="btn btn-primary" disabled={!formData.full_name || !formData.position_title}>
                                {editData ? 'Update Position' : 'Save Position'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default OrgMemberModal
