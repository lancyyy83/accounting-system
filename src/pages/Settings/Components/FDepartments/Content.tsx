import { useState } from 'react'
import DepartmentsList from './DepartmentsList'
import AddDepartmentForm from './AddDepartmentForm'
import EditDepartmentForm from './EditDepartmentForm'
import OrgStructureList from './OrgStructureList'
import BranchesList from './BranchesList'
import BranchForm from './BranchForm'

interface Department {
    dept_id: string
    dept_name: string
    status: number
    created_at: string
}

interface Branch {
    branch_id: string
    branch_name: string
    region: string
    status: number
}

type ViewMode = 'list' | 'add' | 'edit'
type TabMode = 'branches' | 'departments' | 'org-structure'

function Content() {
    // PLEASE DON'T REMOVE THE FIRST TWO PARENT CONTAINERS. THEY ARE NEEDED FOR THE SCROLLING AND PADDING TO WORK PROPERLY. THANK YOU!

    const [activeTab, setActiveTab] = useState<TabMode>('branches')
    const [viewMode, setViewMode] = useState<ViewMode>('list')
    const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null)
    const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null)
    const [refreshList, setRefreshList] = useState(false)

    const handleAddDepartment = () => {
        setViewMode('add')
    }

    const handleEditDepartment = (department: Department) => {
        setSelectedDepartment(department)
        setViewMode('edit')
    }

    const handleAddBranch = () => {
        setViewMode('add')
    }

    const handleEditBranch = (branch: Branch) => {
        setSelectedBranch(branch)
        setViewMode('edit')
    }

    const handleSuccess = () => {
        setViewMode('list')
        setRefreshList(!refreshList)
        setSelectedBranch(null)
        setSelectedDepartment(null)
    }

    const handleCancel = () => {
        setViewMode('list')
        setSelectedDepartment(null)
        setSelectedBranch(null)
    }

    return (
        <div className="page-surface p-4">
            <div className="settings-content-container p-4 shadow-main">
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h3 className="text bold mb-0">Organizational Management</h3>
                </div>

                <ul className="nav nav-tabs mb-4">
                    <li className="nav-item">
                        <button
                            className={`nav-link ${activeTab === 'branches' ? 'active text-success fw-bold' : 'text-muted'}`}
                            onClick={() => {
                                setActiveTab('branches')
                                setViewMode('list')
                            }}
                        >
                            Branches
                        </button>
                    </li>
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

                {activeTab === 'branches' && (
                    <>
                        {viewMode === 'list' && (
                            <>
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <div>
                                        <h5 className="mb-0 fw-bold">Branch Directory</h5>
                                        <small className="text-muted">Manage company branches and regional assignments</small>
                                    </div>

                                    <button className="btn btn-primary" onClick={handleAddBranch}>
                                        Add New Branch
                                    </button>
                                </div>
                                <BranchesList onEdit={handleEditBranch} onRefresh={refreshList} />
                            </>
                        )}

                        {viewMode === 'add' && <BranchForm onSuccess={handleSuccess} onCancel={handleCancel} />}

                        {viewMode === 'edit' && selectedBranch && <BranchForm branch={selectedBranch} onSuccess={handleSuccess} onCancel={handleCancel} />}
                    </>
                )}

                {activeTab === 'departments' && (
                    <>
                        {viewMode === 'list' && (
                            <>
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <div>
                                        <h5 className="mb-0 fw-bold">Department Directory</h5>
                                        <small className="text-muted">
                                            Manage company departments and internal classifications
                                        </small>
                                    </div>

                                    <button className="btn btn-primary" onClick={handleAddDepartment}>
                                        Add New Department
                                    </button>
                                </div>
                                <DepartmentsList onEdit={handleEditDepartment} onRefresh={refreshList} />
                            </>
                        )}

                        {viewMode === 'add' && <AddDepartmentForm onSuccess={handleSuccess} onCancel={handleCancel} />}

                        {viewMode === 'edit' && selectedDepartment && <EditDepartmentForm department={selectedDepartment} onSuccess={handleSuccess} onCancel={handleCancel} />}
                    </>
                )}

                {activeTab === 'org-structure' && (
                    <>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <div>
                                <h5 className="mb-0 fw-bold">Organization Hierarchy</h5>
                                <small className="text-muted">
                                    View and manage the company's structural organization
                                </small>
                            </div>
                        </div>
                        <OrgStructureList />
                    </>
                )}
            </div>
        </div>
    )
}

export default Content
