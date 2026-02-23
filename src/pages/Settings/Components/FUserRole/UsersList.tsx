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
    branch_id?: string
    dept_id?: string
    member_id?: number
    reports_to_member_id?: number
    branch_name?: string
    dept_name?: string
    reports_to_name?: string
}

interface UsersListProps {
    onEdit: (user: User) => void
    onRefresh?: boolean
}

function UsersList({ onEdit, onRefresh }: UsersListProps) {
    const [users, setUsers] = useState<User[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [activeTab, setActiveTab] = useState<'all' | 'active' | 'inactive' | 'pending'>('all')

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
        if (status === 1) return <span className="badge badge-success">Active</span>
        if (status === 2)
            return (
                <span className="badge badge-warning text-dark" style={{ backgroundColor: '#fff3cd', borderColor: '#ffeeba' }}>
                    Pending Approval
                </span>
            )
        return <span className="badge badge-secondary">Inactive</span>
    }

    const handleApprove = async (user: User) => {
        if (!window.confirm(`Are you sure you want to approve ${user.first_name} ${user.last_name}'s account?`)) return

        try {
            const response = await fetch(`${API_BASE_URL}/users/${user.user_id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...user,
                    status: 1, // Change to Active
                }),
            })

            if (!response.ok) throw new Error('Failed to approve user')

            fetchUsers() // Refresh list
        } catch (err) {
            console.error('Error approving user:', err)
            alert('Failed to approve user')
        }
    }

    const filteredUsers = users.filter((user) => {
        if (activeTab === 'all') return true
        if (activeTab === 'active') return user.status === 1
        if (activeTab === 'inactive') return user.status === 0
        if (activeTab === 'pending') return user.status === 2
        return true
    })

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
                <div className="d-flex gap-2">
                    <button className="btn btn-outline-primary btn-sm" onClick={fetchUsers}>
                        <i className="bi bi-arrow-clockwise"></i> Refresh
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <ul className="nav nav-tabs mb-4">
                <li className="nav-item">
                    <button className={`nav-link ${activeTab === 'all' ? 'active text-success fw-bold' : 'text-muted'}`} onClick={() => setActiveTab('all')}>
                        All ({users.length})
                    </button>
                </li>
                <li className="nav-item">
                    <button className={`nav-link ${activeTab === 'active' ? 'active text-success fw-bold' : 'text-muted'}`} onClick={() => setActiveTab('active')}>
                        Active ({users.filter((u) => u.status === 1).length})
                    </button>
                </li>
                <li className="nav-item">
                    <button className={`nav-link ${activeTab === 'pending' ? 'active text-success fw-bold' : 'text-muted'}`} onClick={() => setActiveTab('pending')}>
                        Pending ({users.filter((u) => u.status === 2).length})
                    </button>
                </li>
                <li className="nav-item">
                    <button className={`nav-link ${activeTab === 'inactive' ? 'active text-success fw-bold' : 'text-muted'}`} onClick={() => setActiveTab('inactive')}>
                        Inactive ({users.filter((u) => u.status === 0).length})
                    </button>
                </li>
            </ul>

            {filteredUsers.length === 0 ? (
                <div className="text-center py-5 text-muted">
                    <p>No users found in this category.</p>
                </div>
            ) : (
                <div className="table-responsive">
                    <table className="table table-hover">
                        <thead>
                            <tr>
                                <th>Username</th>
                                <th>Name</th>
                                <th>Designation</th>
                                <th>Branch/Dept</th>
                                <th>Access Level</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.map((user) => (
                                <tr key={user.user_id}>
                                    <td>{user.username}</td>
                                    <td>{`${user.first_name} ${user.last_name}`}</td>
                                    <td>{user.designation}</td>
                                    <td>
                                        <div className="small">
                                            <div className="fw-bold text-dark">{user.branch_name || 'N/A'}</div>
                                            <div className="text-muted">{user.dept_name || 'N/A'}</div>
                                            <div className="text-info mt-1" style={{ fontSize: '0.85em' }}>
                                                <i className="bi bi-person-badge me-1"></i>
                                                {user.reports_to_name || 'No Supervisor'}
                                            </div>
                                        </div>
                                    </td>
                                    <td>{getAccessLevelText(user.access_level)}</td>
                                    <td>{getStatusBadge(user.status)}</td>
                                    <td>
                                        <div className="d-flex gap-2">
                                            {user.status === 2 && (
                                                <button className="btn btn-sm btn-success text-white" onClick={() => handleApprove(user)}>
                                                    <i className="bi bi-check-circle"></i> Approve
                                                </button>
                                            )}
                                            <button className="btn btn-sm btn-outline-primary" onClick={() => onEdit(user)}>
                                                <i className="bi bi-pencil"></i> Edit
                                            </button>
                                        </div>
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
