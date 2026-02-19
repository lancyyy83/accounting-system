import { API_BASE_URL } from '../../../../config/api'
import { useState, useEffect } from 'react'

interface User {
    user_id: number
    username: string
    email: string
    first_name: string
    last_name: string
    birthdate: string
    access_level: number
    designation: string
    status: number
    sex: string
    company_id: string
    phone_number: string
    created_at: string
}

interface UsersListProps {
    onEdit: (user: User) => void
    onRefresh?: boolean
}

function UsersList({ onEdit, onRefresh }: UsersListProps) {
    const [users, setUsers] = useState<User[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const fetchUsers = async () => {
        try {
            setLoading(true)
            const response = await fetch(`${API_BASE_URL}/users`)
            if (!response.ok) throw new Error('Failed to fetch users')
            const data = await response.json()
            setUsers(data)
            setError('')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load users')
            console.error('Error fetching users:', err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchUsers()
    }, [onRefresh])

    const getAccessLevelText = (level: number) => {
        const levels: Record<number, string> = {
            0: 'Admin',
            1: 'Approver',
            2: 'Verifier',
            3: 'Encoder',
        }
        return levels[level] || 'Unknown'
    }

    const getStatusBadge = (status: number) => {
        return status === 1 ? <span className="badge badge-success">Active</span> : <span className="badge badge-secondary">Inactive</span>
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
                <h4 className="text bold mb-0">Users List</h4>
                <button className="btn btn-outline-primary btn-sm" onClick={fetchUsers}>
                    <i className="bi bi-arrow-clockwise"></i> Refresh
                </button>
            </div>

            {users.length === 0 ? (
                <div className="text-center py-5 text-muted">
                    <p>No users found</p>
                </div>
            ) : (
                <div className="table-responsive">
                    <table className="table table-hover">
                        <thead>
                            <tr>
                                <th>Username</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Designation</th>
                                <th>Access Level</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user) => (
                                <tr key={user.user_id}>
                                    <td>{user.username}</td>
                                    <td>{`${user.first_name} ${user.last_name}`}</td>
                                    <td>{user.email}</td>
                                    <td>{user.designation}</td>
                                    <td>{getAccessLevelText(user.access_level)}</td>
                                    <td>{getStatusBadge(user.status)}</td>
                                    <td>
                                        <button className="btn btn-sm btn-outline-primary" onClick={() => onEdit(user)}>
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

export default UsersList
