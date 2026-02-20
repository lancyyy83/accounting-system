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
        <>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="text bold mb-0">Departments List</h4>
                <button
                    className="btn btn-outline-primary btn-sm"
                    onClick={fetchDepartments}
                >
                    <i className="bi bi-arrow-clockwise"></i> Refresh
                </button>
            </div>

            <div className="table-responsive approval-queue">
                <table className="table align-middle">
                    <thead className="table-header-green">
                        <tr>
                            <th>Department ID</th>
                            <th>Department Name</th>
                            <th>Status</th>
                            <th>Created At</th>
                            <th className="text-center">Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {departments.length > 0 ? (
                            departments.map((dept) => (
                                <tr key={dept.dept_id}>
                                    <td>{dept.dept_id}</td>

                                    <td>
                                        <div className="fw-medium">{dept.dept_name}</div>
                                    </td>

                                    <td>
                                        <span className={`badge ${getStatusClass(dept.status)}`}>
                                            {getStatusLabel(dept.status)}
                                        </span>
                                    </td>

                                    <td className="text-muted">
                                        {formatDate(dept.created_at)}
                                    </td>

                                    <td className="text-center">
                                        <button
                                            className="btn btn-sm edit-btn px-3"
                                            onClick={() => onEdit(dept)}
                                        >
                                            <i className="bi bi-eye me-0"></i>
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={5} className="text-center py-4 text-muted">
                                    No departments registered yet.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </>
    )
}

export default DepartmentsList
