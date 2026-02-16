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

            <div className="filter-group">
                <label className="filter-label">
                    <i className="bi bi-wallet2 me-1"></i>
                    Fund
                </label>
                <select
                    className="form-control filter-select"
                    value={selectedFundId}
                    onChange={(e) => setSelectedFundId(e.target.value)}
                >
                    <option value="">Select Fund</option>
                    {funds.map((fund) => (
                        <option key={fund.fund_id} value={fund.fund_id}>
                            {fund.fund_name}
                        </option>
                    ))}
                </select>
            </div>

            <div className="filter-group">
                <label className="filter-label">
                    <i className="bi bi-building me-1"></i>
                    Department
                </label>
                <select
                    className="form-control filter-select"
                    value={selectedDeptId}
                    onChange={(e) => setSelectedDeptId(e.target.value)}
                >
                    <option value="">Select Department</option>
                    {departments.map((dept) => (
                        <option key={dept.dept_id} value={dept.dept_id}>
                            {dept.dept_name}
                        </option>
                    ))}
                </select>
            </div>

            <div className="filter-group">
                <label className="filter-label">
                    <i className="bi bi-flag me-1"></i>
                    Status
                </label>
                <select
                    className="form-control filter-select"
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                >
                    <option value="">All Status</option>
                    <option value="0">Pending</option>
                    <option value="2">Rejected</option>
                    <option value="3">Approved</option>
                    <option value="4">Paid</option>
                </select>
            </div>
        </div>
    )
}

export default BudgetFilters
