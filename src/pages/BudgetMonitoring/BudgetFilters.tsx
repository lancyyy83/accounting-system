import type { Department, Fund } from './types'

interface BudgetFiltersProps {
    search: string
    setSearch: (value: string) => void
    selectedBranchId: string
    setSelectedBranchId: (value: string) => void
    selectedFundId: string
    setSelectedFundId: (value: string) => void
    selectedDeptId: string
    setSelectedDeptId: (value: string) => void
    selectedStatus: string
    setSelectedStatus: (value: string) => void
    branches: any[]
    funds: Fund[]
    departments: Department[]
}

function BudgetFilters({
    search,
    setSearch,
    selectedBranchId,
    setSelectedBranchId,
    selectedFundId,
    setSelectedFundId,
    selectedDeptId,
    setSelectedDeptId,
    selectedStatus,
    setSelectedStatus,
    branches,
    funds,
    departments
}: BudgetFiltersProps) {
    // Check if filters should be enabled
    const isFundEnabled = selectedBranchId !== ''
    const isDepartmentEnabled = isFundEnabled && selectedFundId !== ''
    const isStatusEnabled = isDepartmentEnabled && selectedDeptId !== ''

    // Reset dependent filters when parent filter changes
    const handleBranchChange = (value: string) => {
        setSelectedBranchId(value)
        setSelectedFundId('')
        setSelectedDeptId('')
        setSelectedStatus('')
    }

    const handleFundChange = (value: string) => {
        setSelectedFundId(value)
        // Reset department and status when fund changes
        setSelectedDeptId('')
        setSelectedStatus('')
    }

    const handleDepartmentChange = (value: string) => {
        setSelectedDeptId(value)
        // Reset status when department changes
        setSelectedStatus('')
    }

    const handleClearFilters = () => {
        setSelectedBranchId('')
        setSelectedFundId('')
        setSelectedDeptId('')
        setSelectedStatus('')
        setSearch('')
    }
    const hasActiveFilters = !!(search || selectedBranchId || selectedFundId || selectedDeptId || selectedStatus);
    return (
        <div className="d-flex align-items-end gap-2 mb-3 flex-nowrap overflow-x-auto pb-1">
            <div className="position-relative flex-grow-1" style={{ minWidth: '180px', maxWidth: '250px' }}>
                <input
                    type="text"
                    className="form-control ps-5 rounded-pill"
                    placeholder="Search expenses..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
            </div>

            {/* Branch Filter */}
            <div className="filter-group" style={{ minWidth: '140px' }}>
                <label className="filter-label small mb-1">
                    <i className="bi bi-geo me-1"></i>
                    Branch
                </label>
                <select
                    className="form-control filter-select form-control-sm"
                    value={selectedBranchId}
                    onChange={(e) => handleBranchChange(e.target.value)}
                >
                    <option value="">Select Branch</option>
                    {branches.map((branch) => (
                        <option key={branch.branch_id} value={branch.branch_id}>
                            {branch.branch_name}
                        </option>
                    ))}
                </select>
            </div>

            {/* Fund Filter */}
            <div className="filter-group" style={{ minWidth: '140px' }}>
                <label className={`filter-label small mb-1 ${!isFundEnabled ? 'disabled' : ''}`}>
                    <i className="bi bi-wallet2 me-1"></i>
                    Fund
                </label>
                <select
                    className="form-control filter-select form-control-sm"
                    value={selectedFundId}
                    onChange={(e) => handleFundChange(e.target.value)}
                    disabled={!isFundEnabled}
                >
                    <option value="">Select Fund</option>
                    {funds.map((fund) => (
                        <option key={fund.fund_id} value={fund.fund_id}>
                            {fund.fund_name}
                        </option>
                    ))}
                </select>
            </div>

            {/* Department Filter */}
            <div className="filter-group" style={{ minWidth: '160px' }}>
                <label className={`filter-label small mb-1 ${!isDepartmentEnabled ? 'disabled' : ''}`}>
                    <i className="bi bi-building me-1"></i>
                    Department
                </label>
                <select
                    className="form-control filter-select form-control-sm"
                    value={selectedDeptId}
                    onChange={(e) => handleDepartmentChange(e.target.value)}
                    disabled={!isDepartmentEnabled}
                >
                    <option value="">Select Department</option>
                    {departments.map((dept) => (
                        <option key={dept.dept_id} value={dept.dept_id}>
                            {dept.dept_name}
                        </option>
                    ))}
                </select>
            </div>

            {/* Status Filter */}
            <div className="filter-group" style={{ minWidth: '120px' }}>
                <label className={`filter-label small mb-1 ${!isStatusEnabled ? 'disabled' : ''}`}>
                    <i className="bi bi-flag me-1"></i>
                    Status
                </label>
                <select
                    className="form-control filter-select form-control-sm"
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    disabled={!isStatusEnabled}
                >
                    <option value="">All Status</option>
                    <option value="0">Pending</option>
                    <option value="2">Rejected</option>
                    <option value="3">Approved</option>
                    <option value="4">Paid</option>
                </select>
            </div>

            {/* Refresh Button */}
            <button
                className={`btn btn-sm ${hasActiveFilters ? 'btn-outline-primary' : 'btn-outline-secondary opacity-50'}`}
                style={{ 
                    height: '31px', 
                    width: '31px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    flexShrink: 0
                }}
                onClick={handleClearFilters}
                disabled={!hasActiveFilters}
                title="Refresh filters"
            >
                <i className="bi bi-arrow-clockwise" style={{ margin: 0 }}></i>
            </button>
        </div>
    )
}

export default BudgetFilters
