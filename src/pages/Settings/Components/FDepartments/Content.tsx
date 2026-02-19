import { useState } from 'react'
import DepartmentsList from './DepartmentsList'
import AddDepartmentForm from './AddDepartmentForm'
import EditDepartmentForm from './EditDepartmentForm'
import OrgStructureList from './OrgStructureList'

interface Department {
    dept_id: string
    dept_name: string
    status: number
    created_at: string
}

type ViewMode = 'list' | 'add' | 'edit'
type TabMode = 'departments' | 'org-structure'

function Content() {
    // PLEASE DON'T REMOVE THE FIRST TWO PARENT CONTAINERS. THEY ARE NEEDED FOR THE SCROLLING AND PADDING TO WORK PROPERLY. THANK YOU!

    const [activeTab, setActiveTab] = useState<TabMode>('departments')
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
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h3 className="text bold mb-0">Organizational Management</h3>
            </div>

            <ul className="nav nav-tabs mb-4">
                <li className="nav-item">
                    <button
                        className={`nav-link ${activeTab === 'departments' ? 'active text-success fw-bold' : 'text-muted'}`}
                        onClick={() => {
                            setActiveTab('departments')
                            setViewMode('list')
                        }}
                    >
                        Departments
                    </button>
                </li>
                <li className="nav-item">
                    <button className={`nav-link ${activeTab === 'org-structure' ? 'active text-success fw-bold' : 'text-muted'}`} onClick={() => setActiveTab('org-structure')}>
                        Structural Organization
                    </button>
                </li>
            </ul>

            {activeTab === 'departments' ? (
                <>
                    {viewMode === 'list' && (
                        <>
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h5 className="text fw-semibold mb-0">Department List</h5>
                                <button className="btn btn-primary btn-sm" onClick={handleAddDepartment}>
                                    <i className="bi bi-plus-circle"></i> Add New Department
                                </button>
                            </div>
                            <DepartmentsList onEdit={handleEditDepartment} onRefresh={refreshList} />
                        </>
                    )}

                    {viewMode === 'add' && <AddDepartmentForm onSuccess={handleSuccess} onCancel={handleCancel} />}

                    {viewMode === 'edit' && selectedDepartment && <EditDepartmentForm department={selectedDepartment} onSuccess={handleSuccess} onCancel={handleCancel} />}
                </>
            ) : (
                <>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5 className="text fw-semibold mb-0">Organization Hierarchy</h5>
                    </div>
                    <OrgStructureList />
                </>
            )}
        </div>
    )
}

export default Content
