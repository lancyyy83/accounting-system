import { useState, useEffect } from 'react'
import { API_BASE_URL } from '../../../../config/api'

interface OrgMember {
    member_id?: number
    full_name: string
    position_title: string
    reports_to_member_id: number | null
    branch_id?: string | null
    user_id?: number | null
    signatory_type?: 'section_a' | 'section_b' | 'section_c' | null
    status?: number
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
        signatory_type: null,
    })
    const [branches, setBranches] = useState<any[]>([])

    useEffect(() => {
        if (show) {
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
                    signatory_type: editData.signatory_type || null,
                    status: editData.status ?? 1,
                })
            } else {
                setFormData({
                    full_name: '',
                    position_title: '',
                    reports_to_member_id: null,
                    branch_id: null,
                    user_id: null,
                    status: 1,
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

    const handleSignatoryChange = (value: string) => {
        const type = value ? (value as 'section_a' | 'section_b' | 'section_c') : null
        
        // If changing to a new signatory role, confirm replacement
        if (type && type !== editData?.signatory_type) {
            if (!window.confirm('Are you sure you want to change the current assigned official for this section?')) {
                return
            }
        }

        setFormData((prev) => ({
            ...prev,
            signatory_type: type,
        }))
    }

    const handleBranchChange = (value: string | null) => {
        // Validation for existing members being moved
        if (editData && String(value) !== String(editData.branch_id)) {
            // Check if others report to this person
            const hasSubordinates = allMembers.some(m => m.reports_to_member_id === editData.member_id)
            if (hasSubordinates) {
                if (!window.confirm('Someone is assigned or reporting to this person. Are you sure you want to move him to another branch?')) {
                    return
                }
            }

            // Check if they are currently assigned to a signatory role
            if (editData.signatory_type) {
                if (!window.confirm('This person is currently assigned to a signatory role. Moving them to another branch will clear this assignment. Are you sure you want to proceed?')) {
                    return
                }
            }
        }

        setFormData(prev => ({ 
            ...prev, 
            branch_id: value || null,
            // Clear reports_to when changing branches as new parent must be in the new branch
            reports_to_member_id: null 
        }))
    }

    const handleStatusChange = (newStatus: number) => {
        if (editData && newStatus === 0) {
            // Check if others report to this person
            const hasSubordinates = allMembers.some(m => m.reports_to_member_id === editData.member_id && m.status !== 0)
            if (hasSubordinates) {
                if (!window.confirm('Someone is assigned or reporting to this person. Making them inactive will remove them as their supervisor. Are you sure you want to proceed?')) {
                    return
                }
            }

            // Check if they are currently assigned to a signatory role
            if (editData.signatory_type) {
                if (!window.confirm('This person is currently assigned to a signatory role. Making them inactive will clear this assignment. Are you sure you want to proceed?')) {
                    return
                }
            }

            // If proceeding with deactivation, also clear their signatory type
            setFormData(prev => ({ 
                ...prev, 
                status: 0,
                signatory_type: null,
                reports_to_member_id: null // Also clear who they report to
            }))
            return
        }

        setFormData(prev => ({ ...prev, status: newStatus }))
    }

    const selectedBranch = branches.find((b) => String(b.branch_id) === String(formData.branch_id))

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
                            <div className="mb-3">
                                <label className="form-label fw-semibold">Full Name / Person Name</label>
                                <input type="text" className="form-control" value={formData.full_name} onChange={(e) => setFormData((prev) => ({ ...prev, full_name: e.target.value }))} placeholder="e.g. Mark Davis" required />
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold">Branch Assignment</label>
                                <select
                                    className="form-select"
                                    value={formData.branch_id || ''}
                                    onChange={(e) => handleBranchChange(e.target.value || null)}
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
                                <label className="form-label fw-semibold">Office Signatory Role</label>
                                <select
                                    className="form-select border-primary-subtle"
                                    value={formData.signatory_type || ''}
                                    onChange={(e) => handleSignatoryChange(e.target.value)}
                                >
                                    <option value="">-- Not a Signatory --</option>
                                    <option value="section_a">Section A (Requesting Official) - Currently: {selectedBranch?.section_a_name || 'None'}</option>
                                    <option value="section_b">Section B (Budget Officer) - Currently: {selectedBranch?.section_b_name || 'None'}</option>
                                    <option value="section_c">Section C (Chief Accountant) - Currently: {selectedBranch?.section_c_name || 'None'}</option>
                                </select>
                                <small className="text-muted">
                                    Assign this position as an official signatory for the branch.
                                </small>
                            </div>
                            <div className="mb-3">
                                <label className="form-label fw-semibold">Reports To (Parent Position)</label>
                                <select className="form-select" value={formData.reports_to_member_id || ''} onChange={(e) => setFormData((prev) => ({ ...prev, reports_to_member_id: e.target.value ? Number(e.target.value) : null }))}>
                                    <option value="">None (Top Level)</option>
                                    {allMembers
                                        .filter((m) => m.member_id !== editData?.member_id)
                                        .filter((m) => m.status !== 0) // Only show active members as potential managers
                                        .filter((m) => {
                                            if (!formData.branch_id) return true
                                            return String(m.branch_id) === String(formData.branch_id)
                                        })
                                        .map((member) => (
                                            <option key={member.member_id} value={member.member_id}>
                                                {member.full_name} ({member.position_title})
                                            </option>
                                        ))}
                                </select>
                            </div>
                            {editData && (
                                <div className="mt-4 pt-3 border-top">
                                    <label className="form-label fw-semibold d-block">Account Status</label>
                                    <div className="btn-group w-100" role="group">
                                        <input
                                            type="radio"
                                            className="btn-check"
                                            name="status"
                                            id="status-active"
                                            autoComplete="off"
                                            checked={formData.status === 1}
                                            onChange={() => handleStatusChange(1)}
                                        />
                                        <label className="btn btn-outline-success" htmlFor="status-active">
                                            <i className="bi bi-check-circle me-1"></i> Active
                                        </label>

                                        <input
                                            type="radio"
                                            className="btn-check"
                                            name="status"
                                            id="status-inactive"
                                            autoComplete="off"
                                            checked={formData.status === 0}
                                            onChange={() => handleStatusChange(0)}
                                        />
                                        <label className="btn btn-outline-danger" htmlFor="status-inactive">
                                            <i className="bi bi-x-circle me-1"></i> Inactive
                                        </label>
                                    </div>
                                    <small className="text-muted mt-2 d-block">
                                        Setting a position to inactive will hide it from the organizational chart.
                                    </small>
                                </div>
                            )}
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
