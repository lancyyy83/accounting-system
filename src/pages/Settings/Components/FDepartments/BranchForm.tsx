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
}

interface BranchFormProps {
    branch?: Branch
    onSuccess: () => void
    onCancel: () => void
}

function BranchForm({ branch, onSuccess, onCancel }: BranchFormProps) {
    const [regions, setRegions] = useState<RegionOption[]>([])
    const [formData, setFormData] = useState({
        branch_name: branch?.branch_name || '',
        region: branch?.region || '',
        status: branch?.status || 1,
    })
    const [isSubmitting, setIsSubmitting] = useState(false)

    useEffect(() => {
        const loadRegions = async () => {
            const data = await parseRegionExcel(regionFile)
            setRegions(data)
        }
        loadRegions()
    }, [])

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
        <div className="w-100" style={{ maxWidth: '800px' }}>
            <h5 className="fw-bold mb-4 text-success">
                {branch ? 'Update Branch' : 'Register New Branch'}
            </h5>
            <form onSubmit={handleSubmit} className="row g-4">
                <div className="col-md-6">
                    <label className="fw-bold small mb-1">Branch Name</label>
                    <input 
                        type="text" 
                        className="form-control" 
                        value={formData.branch_name} 
                        onChange={(e) => setFormData({ ...formData, branch_name: e.target.value })} 
                        required 
                    />
                </div>
                <div className="col-md-6">
                    <label className="fw-bold small mb-1">Region</label>
                    <select 
                        className="form-select" 
                        value={formData.region} 
                        onChange={(e) => setFormData({ ...formData, region: e.target.value })} 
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
                    <label className="fw-bold small mb-1">Status</label>
                    <select 
                        className="form-select" 
                        value={formData.status} 
                        onChange={(e) => setFormData({ ...formData, status: Number(e.target.value) })}
                    >
                        <option value={1}>Active</option>
                        <option value={2}>Pending</option>
                        <option value={3}>Inactive</option>
                    </select>
                </div>
                <div className="col-12 pt-3 border-top mt-4 d-flex gap-2">
                    <button type="submit" className="btn btn-success px-5" disabled={isSubmitting}>
                        {isSubmitting ? 'Saving...' : 'Save Branch'}
                    </button>
                    <button type="button" className="btn btn-light px-4" onClick={onCancel}>
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    )
}

export default BranchForm
