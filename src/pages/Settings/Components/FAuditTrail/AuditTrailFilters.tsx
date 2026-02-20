interface AuditTrailFiltersProps {
    search: string
    setSearch: (value: string) => void
    fromDate: string
    setFromDate: (value: string) => void
    toDate: string
    setToDate: (value: string) => void
    selectedType: string
    setSelectedType: (value: string) => void
    selectedAction: string
    setSelectedAction: (value: string) => void
    onClear: () => void
}

function AuditTrailFilters({
    search,
    setSearch,
    fromDate,
    setFromDate,
    toDate,
    setToDate,
    selectedType,
    setSelectedType,
    selectedAction,
    setSelectedAction,
    onClear
}: AuditTrailFiltersProps) {
    return (
        <div className="d-flex align-items-end gap-2 mb-3 flex-nowrap overflow-x-auto pb-1">
            {/* Search Filter */}
            <div className="position-relative flex-grow-1" style={{ minWidth: '180px', maxWidth: '250px' }}>
                <input
                    type="text"
                    className="form-control ps-5 rounded-pill"
                    placeholder="Search actor or ID..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
            </div>

            {/* Date From Filter */}
            <div className="filter-group" style={{ minWidth: '140px' }}>
                <label className="filter-label small mb-1">
                    <i className="bi bi-calendar-event me-1"></i>
                    From
                </label>
                <input
                    type="date"
                    className="form-control filter-select form-control-sm"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                />
            </div>

            {/* Date To Filter */}
            <div className="filter-group" style={{ minWidth: '140px' }}>
                <label className="filter-label small mb-1">
                    <i className="bi bi-calendar-event-fill me-1"></i>
                    To
                </label>
                <input
                    type="date"
                    className="form-control filter-select form-control-sm"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                />
            </div>

            {/* Type Filter */}
            <div className="filter-group" style={{ minWidth: '130px' }}>
                <label className="filter-label small mb-1">
                    <i className="bi bi-tag me-1"></i>
                    Type
                </label>
                <select
                    className="form-control filter-select form-control-sm"
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                >
                    <option value="All">All Types</option>
                    <option value="ObR Only">ObR Only</option>
                    <option value="JEV Only">JEV Only</option>
                </select>
            </div>

            {/* Action Filter */}
            <div className="filter-group" style={{ minWidth: '130px' }}>
                <label className="filter-label small mb-1">
                    <i className="bi bi-lightning-charge me-1"></i>
                    Action
                </label>
                <select
                    className="form-control filter-select form-control-sm"
                    value={selectedAction}
                    onChange={(e) => setSelectedAction(e.target.value)}
                >
                    <option value="All">All Actions</option>
                    <option value="Created">Created</option>
                    <option value="Verified">Verified</option>
                    <option value="Approved">Approved</option>
                    <option value="Returned">Returned</option>
                    <option value="Rejected">Rejected</option>
                </select>
            </div>

            {/* Reset Button */}
            <button
                className="btn btn-outline-secondary btn-sm rounded-pill px-3 flex-shrink-0"
                onClick={onClear}
                style={{ height: '38px', backgroundColor: '#6fab23', color: '#ffffff', border: 'none' }}
            >
                <i className="bi bi-arrow-counterclockwise me-1"></i>
                Reset
            </button>
        </div>
    )
}


export default AuditTrailFilters
