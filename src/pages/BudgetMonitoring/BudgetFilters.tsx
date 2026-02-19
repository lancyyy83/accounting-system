import type { Department, Fund } from './types'

interface BudgetFiltersProps {
    search: string
    setSearch: (value: string) => void
    selectedFundId: string
    setSelectedFundId: (value: string) => void
    selectedDeptId: string
    setSelectedDeptId: (value: string) => void
    selectedStatus: string
    setSelectedStatus: (value: string) => void
    funds: Fund[]
    departments: Department[]
}

function BudgetFilters({
    search,
    setSearch,
    selectedFundId,
    setSelectedFundId,
    selectedDeptId,
    setSelectedDeptId,
    selectedStatus,
    setSelectedStatus,
    funds,
    departments
}: BudgetFiltersProps) {
    // Check if filters should be enabled
    const isDepartmentEnabled = selectedFundId !== ''
    const isStatusEnabled = selectedFundId !== '' && selectedDeptId !== ''

    // Reset dependent filters when parent filter changes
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
        setSelectedFundId('')
        setSelectedDeptId('')
        setSelectedStatus('')
        setSearch('')
    }
    const hasActiveFilters = !!(search || selectedFundId || selectedDeptId || selectedStatus);
    return (
        <div className="d-flex align-items-end gap-3 mb-3 flex-wrap">
            <div className="position-relative" style={{ width: '280px' }}>
                <input
                    type="text"
                    className="form-control ps-5 rounded-pill"
                    placeholder="Search expenses..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
            </div>

            {/* Fund Filter */}
            <div className="filter-group">
                <label className="filter-label">
                    <i className="bi bi-wallet2 me-1"></i>
                    Fund
                </label>
                <select
                    className="form-control filter-select"
                    value={selectedFundId}
                    onChange={(e) => handleFundChange(e.target.value)}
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
            <div className="filter-group">
                <label className={`filter-label ${!isDepartmentEnabled ? 'disabled' : ''}`}>
                    <i className="bi bi-building me-1"></i>
                    Department
                </label>
                <select
                    className="form-control filter-select"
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
            <div className="filter-group">
                <label className={`filter-label ${!isStatusEnabled ? 'disabled' : ''}`}>
                    <i className="bi bi-flag me-1"></i>
                    Status
                </label>
                <select
                    className="form-control filter-select"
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
                    height: '38px', 
                    width: '38px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center'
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
