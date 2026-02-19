import { useState } from 'react'
import FundsList from './FundsList'
import AddFundForm from './AddFundForm'
import EditFundForm from './EditFundForm'
import BudgetAllocationsList from './BudgetAllocationsList'
import AddAllocationForm from './AddAllocationForm'
import EditAllocationForm from './EditAllocationForm'

interface Fund {
    fund_id: number
    fund_name: string
    fund_type: string
    total_budget_amount: number
    created_at: string
}

interface BudgetAllocation {
    id: number
    fund_id: number
    dept_id: string
    allocated_amount: number
    start_date: string
    end_date: string
    created_at: string
    fund_name: string
    dept_name: string
}

type ViewMode = 'list' | 'add' | 'edit' | 'allocations' | 'add-allocation' | 'edit-allocation'

function Content() {
    // PLEASE DON'T REMOVE THE FIRST TWO PARENT CONTAINERS. THEY ARE NEEDED FOR THE SCROLLING AND PADDING TO WORK PROPERLY. THANK YOU!

    const [viewMode, setViewMode] = useState<ViewMode>('list')
    const [selectedFund, setSelectedFund] = useState<Fund | null>(null)
    const [selectedAllocation, setSelectedAllocation] = useState<BudgetAllocation | null>(null)
    const [refreshList, setRefreshList] = useState(false)

    const handleAddFund = () => {
        setViewMode('add')
    }

    const handleEditFund = (fund: Fund) => {
        setSelectedFund(fund)
        setViewMode('edit')
    }

    const handleViewAllocations = (fund: Fund) => {
        setSelectedFund(fund)
        setViewMode('allocations')
    }

    const handleAddAllocation = () => {
        setViewMode('add-allocation')
    }

    const handleEditAllocation = (allocation: BudgetAllocation) => {
        setSelectedAllocation(allocation)
        setViewMode('edit-allocation')
    }

    const handleBackToAllocations = () => {
        setViewMode('allocations')
        setSelectedAllocation(null)
        setRefreshList(!refreshList)
    }

    const handleSuccess = () => {
        setViewMode('list')
        setSelectedFund(null)
        setSelectedAllocation(null)
        setRefreshList(!refreshList)
    }

    const handleCancel = () => {
        setViewMode('list')
        setSelectedFund(null)
        setSelectedAllocation(null)
    }

    const handleBackToList = () => {
        setViewMode('list')
        setSelectedFund(null)
        setSelectedAllocation(null)
    }

    return (
        <div className="settings-content-container p-4 bg-white">
            {viewMode === 'list' && (
                <>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h3 className="text bold mb-0">Fund Management</h3>
                        <button className="btn btn-primary" onClick={handleAddFund}>
                            <i className="bi bi-plus-circle"></i> Add New Fund
                        </button>
                    </div>
                    <FundsList onEdit={handleEditFund} onViewAllocations={handleViewAllocations} onRefresh={refreshList} />
                </>
            )}

            {viewMode === 'add' && <AddFundForm onSuccess={handleSuccess} onCancel={handleCancel} />}

            {viewMode === 'edit' && selectedFund && <EditFundForm fund={selectedFund} onSuccess={handleSuccess} onCancel={handleCancel} />}

            {viewMode === 'allocations' && selectedFund && (
                <>
                    <div className="d-flex justify-content-end mb-3">
                        <button className="btn btn-primary" onClick={handleAddAllocation}>
                            <i className="bi bi-plus-circle"></i> Add Allocation
                        </button>
                    </div>
                    <BudgetAllocationsList fund={selectedFund} onEdit={handleEditAllocation} onBack={handleBackToList} onRefresh={refreshList} />
                </>
            )}

            {viewMode === 'add-allocation' && selectedFund && <AddAllocationForm fund={selectedFund} onSuccess={handleBackToAllocations} onCancel={handleBackToAllocations} />}

            {viewMode === 'edit-allocation' && selectedAllocation && <EditAllocationForm allocation={selectedAllocation} onSuccess={handleBackToAllocations} onCancel={handleBackToAllocations} />}
        </div>
    )
}

export default Content
