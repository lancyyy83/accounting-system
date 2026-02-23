import { useState, useEffect } from 'react'
import { API_BASE_URL } from '../../../../config/api'
import { parseRegionExcel } from '../../../../utils/excelParser'
import type { RegionOption } from '../../../../utils/excelParser'
import regionFile from '../../../../assets/List of Region - 20260219.xlsx'

interface Branch {
    branch_id: string
    branch_name: string
    region: string
    status: number
    section_a?: number | null
    section_b?: number | null
    section_c?: number | null
}

interface OrgMember {
    member_id: number
    full_name: string
    position_title: string
    branch_id: string
}

interface BranchFormProps {
    branch?: Branch
    onSuccess: () => void
    onCancel: () => void
}

function BranchForm({ branch, onSuccess, onCancel }: BranchFormProps) {
    const [regions, setRegions] = useState<RegionOption[]>([])
    const [branchMembers, setBranchMembers] = useState<OrgMember[]>([])
    const [formData, setFormData] = useState({
        branch_name: branch?.branch_name || '',
        region: branch?.region || '',
        status: branch?.status || 1,
        section_a: branch?.section_a || null,
        section_b: branch?.section_b || null,
        section_c: branch?.section_c || null,
    })
    const [isSubmitting, setIsSubmitting] = useState(false)

    useEffect(() => {
        const loadRegions = async () => {
            const data = await parseRegionExcel(regionFile)
            setRegions(data)
        }
        loadRegions()

        if (branch) {
            fetchBranchMembers()
        }
    }, [branch])

    const fetchBranchMembers = async () => {
        try {
            // Fetch hierarchy and filter for this branch
            const response = await fetch(`${API_BASE_URL}/org-structure/hierarchy`)
            if (response.ok) {
                const data = await response.json()
                const filtered = data.filter((m: any) => m.branch_id === branch?.branch_id)
                setBranchMembers(filtered)
            }
        } catch (error) {
            console.error('Failed to fetch branch members:', error)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)

        // Get current user ID
        const userStr = localStorage.getItem('user')
        const currentUser = userStr ? JSON.parse(userStr) : null
        const currentUserId = currentUser?.user_id || 0

        try {
            let response
            if (branch) {
                // Update
                response = await fetch(`${API_BASE_URL}/branches/${branch.branch_id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData),
                })
            } else {
                // Create
                response = await fetch(`${API_BASE_URL}/branches`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        ...formData,
                        created_by: currentUserId,
                    }),
                })
            }

            if (response.ok) {
                onSuccess()
            } else {
                const errorData = await response.json()
                alert('Error: ' + errorData.error)
            }
        } catch (error) {
            console.error('Error saving branch:', error)
            alert('Failed to save branch.')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="settings-card p-4">
            <h4 className="text bold mb-4">{branch ? 'Edit Branch' : 'Register New Branch'}</h4>

            <form onSubmit={handleSubmit}>
                <div className="row g-3">
                    {branch && (
                        <div className="col-md-6">
                            <label className="fw-bold small mb-1">Branch ID</label>
                            <input className="form-control" value={branch.branch_id} disabled />
                        </div>
                    )}

                    <div className="col-md-6">
                        <label className="fw-bold small mb-1">Branch Name *</label>
                        <input
                            className="form-control"
                            value={formData.branch_name}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    branch_name: e.target.value,
                                })
                            }
                            placeholder="Enter branch name"
                            required
                        />
                    </div>

                    <div className="col-md-6">
                        <label className="fw-bold small mb-1">Region *</label>
                        <select
                            className="form-select"
                            value={formData.region}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    region: e.target.value,
                                })
                            }
                            required
                        >
                            <option value="">Select Region...</option>
                            {regions.map((reg, i) => (
                                <option key={i} value={`${reg.name} (${reg.uacs})`}>
                                    {reg.name} ({reg.uacs})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="col-md-6">
                        <label className="fw-bold small mb-1">Status *</label>
                        <select
                            className="form-select"
                            value={formData.status}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    status: Number(e.target.value),
                                })
                            }
                        >
                            <option value={1}>Active</option>
                            <option value={2}>Pending</option>
                            <option value={3}>Inactive</option>
                        </select>
                    </div>

                    {branch && (
                        <>
                            <div className="col-12 mt-4 pt-4 border-top">
                                <h6 className="fw-bold text-primary mb-3">Office Signatories</h6>
                                <p className="small text-muted mb-3">Assign the official signatories for this branch. These members must first be added to the Organizational Structure of this branch.</p>
                            </div>
                            <div className="col-md-4">
                                <label className="fw-bold small mb-1">Section A (Requesting Official)</label>
                                <select className="form-select border-primary-subtle" value={formData.section_a || ''} onChange={(e) => setFormData({ ...formData, section_a: e.target.value ? Number(e.target.value) : null })}>
                                    <option value="">-- Not Assigned --</option>
                                    {branchMembers.map((m) => (
                                        <option key={m.member_id} value={m.member_id}>
                                            {m.full_name} ({m.position_title})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-md-4">
                                <label className="fw-bold small mb-1">Section B (Budget Officer)</label>
                                <select className="form-select border-primary-subtle" value={formData.section_b || ''} onChange={(e) => setFormData({ ...formData, section_b: e.target.value ? Number(e.target.value) : null })}>
                                    <option value="">-- Not Assigned --</option>
                                    {branchMembers.map((m) => (
                                        <option key={m.member_id} value={m.member_id}>
                                            {m.full_name} ({m.position_title})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-md-4">
                                <label className="fw-bold small mb-1">Section C (Chief Accountant)</label>
                                <select className="form-select border-primary-subtle" value={formData.section_c || ''} onChange={(e) => setFormData({ ...formData, section_c: e.target.value ? Number(e.target.value) : null })}>
                                    <option value="">-- Not Assigned --</option>
                                    {branchMembers.map((m) => (
                                        <option key={m.member_id} value={m.member_id}>
                                            {m.full_name} ({m.position_title})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </>
                    )}

                    <div className="col-12 pt-4 border-top mt-4 d-flex gap-2">
                        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                            {isSubmitting ? 'Saving...' : branch ? 'Update Branch' : 'Register Branch'}
                        </button>
                        <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>
                            Cancel
                        </button>
                    </div>
                </div>
            </form>
        </div>
    )
}

export default BranchForm
