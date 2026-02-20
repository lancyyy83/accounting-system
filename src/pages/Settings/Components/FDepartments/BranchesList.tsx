import { API_BASE_URL } from '../../../../config/api'
import { useState, useEffect } from 'react'
import BranchActionModal from '../../../../components/BranchActionModal'

interface Branch {
    branch_id: string
    branch_name: string
    region: string
    status: number
    created_by: number
    first_name?: string
    last_name?: string
    created_at: string
}

interface BranchesListProps {
    onEdit: (branch: Branch) => void
    onRefresh?: boolean
}

function BranchesList({ onEdit, onRefresh }: BranchesListProps) {
    const [actionBranch, setActionBranch] = useState<Branch | null>(null)
    const [branches, setBranches] = useState<Branch[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const fetchBranches = async () => {
        try {
            setLoading(true)
            const response = await fetch(`${API_BASE_URL}/branches`)
            if (!response.ok) throw new Error('Failed to fetch branches')
            const data = await response.json()
            setBranches(data)
            setError('')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load branches')
            console.error('Error fetching branches:', err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchBranches()
    }, [onRefresh])

    const handleDeleteBranch = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this branch?')) return

        try {
            const response = await fetch(`${API_BASE_URL}/branches/${id}`, {
                method: 'DELETE',
            })
            if (response.ok) {
                fetchBranches()
            } else {
                const errorData = await response.json()
                alert('Error: ' + errorData.error)
            }
        } catch (error) {
            console.error('Error deleting branch:', error)
        }
    }

    const getStatusClass = (status: number) => {
        switch (status) {
            case 1: return 'bg-success'
            case 2: return 'bg-secondary'
            case 3: return 'bg-danger'
            default: return 'bg-secondary'
        }
    }

    const getStatusLabel = (status: number) => {
        switch (status) {
            case 1: return 'Active'
            case 2: return 'Pending'
            case 3: return 'Inactive'
            default: return 'Unknown'
        }
    }

    if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary" role="status"></div></div>
    if (error) return <div className="alert alert-danger">{error}</div>

    return (
        <div className="table-responsive approval-queue">
            <table className="table align-middle">
                <thead className="table-header-green">
                    <tr>
                        <th>Branch</th>
                        <th>Region (UACS)</th>
                        <th>Created By</th>
                        <th>Status</th>
                        <th className="text-center">Action</th>
                    </tr>
                </thead>

                <tbody>
                    {branches.length > 0 ? (
                        branches.map((b) => (
                            <tr key={b.branch_id}>
                                <td>
                                    <div className="fw-medium">{b.branch_name}</div>
                                    <small className="text-muted">{b.branch_id}</small>
                                </td>

                                <td className="text-muted">{b.region}</td>

                                <td>
                                    {b.first_name
                                        ? `${b.first_name} ${b.last_name}`
                                        : <span className="text-muted">User ID: {b.created_by}</span>
                                    }
                                </td>

                                <td>
                                    <span className={`badge ${getStatusClass(b.status)}`}>
                                        {getStatusLabel(b.status)}
                                    </span>
                                </td>

                                <td className="text-center">
                                    <button
                                        className="btn btn-sm edit-btn px-3"
                                        title="Branch Actions"
                                        onClick={() => setActionBranch(b)}
                                    >
                                        <i className="bi bi-eye me-0"></i>
                                    </button>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan={5} className="text-center py-4 text-muted">
                                No branches registered yet.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
            {actionBranch && (
                <BranchActionModal
                    branchName={actionBranch.branch_name}
                    onClose={() => setActionBranch(null)}
                    onEdit={() => {
                        onEdit(actionBranch)
                        setActionBranch(null)
                    }}
                    onDelete={() => {
                        handleDeleteBranch(actionBranch.branch_id)
                        setActionBranch(null)
                    }}
                />
            )}
        </div>
    )
}

export default BranchesList
