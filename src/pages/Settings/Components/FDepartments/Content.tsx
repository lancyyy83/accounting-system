import { useState } from 'react'
import DepartmentsList from './DepartmentsList'
import AddDepartmentForm from './AddDepartmentForm'
import EditDepartmentForm from './EditDepartmentForm'

interface Department {
    dept_id: string
    dept_name: string
    status: number
    created_at: string
}

type ViewMode = 'list' | 'add' | 'edit'

function Content() {
    // PLEASE DON'T REMOVE THE FIRST TWO PARENT CONTAINERS. THEY ARE NEEDED FOR THE SCROLLING AND PADDING TO WORK PROPERLY. THANK YOU!

    const [viewMode, setViewMode] = useState<ViewMode>('list')
    const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null)
    const [refreshList, setRefreshList] = useState(false)

    const handleAddDepartment = () => {
        setViewMode('add')
    }

    const handleEditDepartment = (department: Department) => {
        setSelectedDepartment(department)
        setViewMode('edit')
    }

    const handleSuccess = () => {
        setViewMode('list')
        setRefreshList(!refreshList)
    }

    const handleCancel = () => {
        setViewMode('list')
        setSelectedDepartment(null)
    }

    return (
        <div className="settings-content-container p-4 bg-white">
            {viewMode === 'list' && (
                <>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h3 className="text bold mb-0">Department Management</h3>
                        <button className="btn btn-primary" onClick={handleAddDepartment}>
                            <i className="bi bi-plus-circle"></i> Add New Department
                        </button>
                    </div>
                    <DepartmentsList onEdit={handleEditDepartment} onRefresh={refreshList} />
                </>
            )}

            {viewMode === 'add' && <AddDepartmentForm onSuccess={handleSuccess} onCancel={handleCancel} />}

            {viewMode === 'edit' && selectedDepartment && <EditDepartmentForm department={selectedDepartment} onSuccess={handleSuccess} onCancel={handleCancel} />}
        </div>
    )
}

export default Content
