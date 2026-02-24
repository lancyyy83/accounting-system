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
        <div className="charts-of-accounts-content">
            <div className="coa-filter-modern">
                <div className="coa-filter-grid">

                    <div className="coa-filter-item">
                        <label><i className="bi bi-search"></i>Search</label>
                        <input
                            type="text"
                            placeholder="Search actor or ID..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="coa-filter-item">
                        <label><i className="bi bi-calendar-event"></i>From</label>
                        <input
                            type="date"
                            value={fromDate}
                            onChange={(e) => setFromDate(e.target.value)}
                        />
                    </div>

                    <div className="coa-filter-item">
                        <label><i className="bi bi-calendar-event-fill"></i>To</label>
                        <input
                            type="date"
                            value={toDate}
                            onChange={(e) => setToDate(e.target.value)}
                        />
                    </div>

                    <div className="coa-filter-item">
                        <label><i className="bi bi-tag"></i>Type</label>
                        <select
                            value={selectedType}
                            onChange={(e) => setSelectedType(e.target.value)}
                        >
                            <option value="All">All Types</option>
                            <option value="ObR Only">ObR Only</option>
                            <option value="JEV Only">JEV Only</option>
                        </select>
                    </div>

                    <div className="coa-filter-item">
                        <label><i className="bi bi-lightning-charge"></i>Action</label>
                        <select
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

                    <div className="coa-filter-actions">
                        <button onClick={onClear}>Clear Filters</button>
                    </div>

                </div>
            </div>
        </div>
    )
}

export default AuditTrailFilters
