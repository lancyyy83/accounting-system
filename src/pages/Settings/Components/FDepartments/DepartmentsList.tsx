import { API_BASE_URL } from '../../../../config/api'
import { useState, useEffect } from 'react'

interface Department {
    dept_id: string
    dept_name: string
    status: number
    created_at: string
}

interface DepartmentsListProps {
    onEdit: (department: Department) => void
    onRefresh?: boolean
}

function DepartmentsList({ onEdit, onRefresh }: DepartmentsListProps) {
    const [departments, setDepartments] = useState<Department[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const fetchDepartments = async () => {
        try {
            setLoading(true)
            const response = await fetch(`${API_BASE_URL}/departments`)
            if (!response.ok) throw new Error('Failed to fetch departments')
            const data = await response.json()
            setDepartments(data)
            setError('')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load departments')
            console.error('Error fetching departments:', err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchDepartments()
    }, [onRefresh])

    const getStatusBadge = (status: number) => {
        return status === 1 ? <span className="badge badge-success">Active</span> : <span className="badge badge-secondary">Inactive</span>
    }

    const formatDate = (dateString: string) => {
        const date = new Date(dateString)
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        })
    }

    if (loading) {
        return (
            <div className="settings-card p-4">
                <div className="text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="settings-card p-4">
                <div className="alert alert-danger">{error}</div>
            </div>
        )
    }

    return (
        <div className="settings-card p-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="text bold mb-0">Departments List</h4>
                <button className="btn btn-outline-primary btn-sm" onClick={fetchDepartments}>
                    <i className="bi bi-arrow-clockwise"></i> Refresh
                </button>
            </div>

            {departments.length === 0 ? (
                <div className="text-center py-5 text-muted">
                    <p>No departments found</p>
                </div>
            ) : (
                <div className="table-responsive">
                    <table className="table table-hover">
                        <thead>
                            <tr>
                                <th>Department ID</th>
                                <th>Department Name</th>
                                <th>Status</th>
                                <th>Created At</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {departments.map((dept) => (
                                <tr key={dept.dept_id}>
                                    <td>{dept.dept_id}</td>
                                    <td>{dept.dept_name}</td>
                                    <td>{getStatusBadge(dept.status)}</td>
                                    <td>{formatDate(dept.created_at)}</td>
                                    <td>
                                        <button className="btn btn-sm btn-outline-primary" onClick={() => onEdit(dept)}>
                                            <i className="bi bi-pencil"></i> Edit
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}

export default DepartmentsList
