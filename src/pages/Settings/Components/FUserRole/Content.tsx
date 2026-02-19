import { useState } from 'react'
import AddUserForm from './AddUserForm'
import EditUserForm from './EditUserForm'
import UsersList from './UsersList'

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

type ViewMode = 'list' | 'add' | 'edit'

function Content() {
    // PLEASE DON'T REMOVE THE FIRST TWO PARENT CONTAINERS. THEY ARE NEEDED FOR THE SCROLLING AND PADDING TO WORK PROPERLY. THANK YOU!

    const [viewMode, setViewMode] = useState<ViewMode>('list')
    const [selectedUser, setSelectedUser] = useState<User | null>(null)
    const [refreshList, setRefreshList] = useState(false)

    const handleAddUser = () => {
        setViewMode('add')
    }

    const handleEditUser = (user: User) => {
        setSelectedUser(user)
        setViewMode('edit')
    }

    const handleSuccess = () => {
        setViewMode('list')
        setSelectedUser(null)
        setRefreshList(!refreshList)
    }

    const handleCancel = () => {
        setViewMode('list')
        setSelectedUser(null)
    }

    return (
        <div className="settings-content-container p-4 bg-white">
            {viewMode === 'list' && (
                <>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h3 className="text bold mb-0">User Management</h3>
                        <button className="btn btn-primary" onClick={handleAddUser}>
                            <i className="bi bi-plus-circle"></i> Add New User
                        </button>
                    </div>
                    <UsersList onEdit={handleEditUser} onRefresh={refreshList} />
                </>
            )}

            {viewMode === 'add' && <AddUserForm onSuccess={handleSuccess} onCancel={handleCancel} />}

            {viewMode === 'edit' && selectedUser && <EditUserForm user={selectedUser} onSuccess={handleSuccess} onCancel={handleCancel} />}
        </div>
    )
}

export default Content
