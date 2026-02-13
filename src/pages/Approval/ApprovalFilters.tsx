import React from 'react'

interface ApprovalFiltersProps {
    search: string
    setSearch: (val: string) => void
    typeFilter: 'All' | 'OBR' | 'JEV'
    setTypeFilter: (val: 'All' | 'OBR' | 'JEV') => void
    activeTab: 'pending' | 'final'
    setActiveTab: (val: 'pending' | 'final') => void
    setSelectedRows: (val: any[]) => void
    showFilter: boolean
    setShowFilter: (val: boolean) => void
    startDate: string
    setStartDate: (val: string) => void
    endDate: string
    setEndDate: (val: string) => void
    filterRef: React.RefObject<HTMLDivElement | null>
    canViewPending: boolean
    canViewFinal: boolean
}

const ApprovalFilters: React.FC<ApprovalFiltersProps> = ({ search, setSearch, typeFilter, setTypeFilter, activeTab, setActiveTab, setSelectedRows, showFilter, setShowFilter, startDate, setStartDate, endDate, setEndDate, filterRef, canViewPending, canViewFinal }) => {
    return (
        <div className="d-flex justify-content-between align-items-center mb-3">
            <div className="position-relative" style={{ width: '280px' }}>
                <input type="text" className="form-control ps-5 rounded-pill" placeholder="Search transactions..." value={search} onChange={(e) => setSearch(e.target.value)} />
                <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
            </div>

            <div className="d-flex align-items-center gap-2">
                <div className="tab-buttons">
                    <button className={`tab-btn ${typeFilter === 'All' ? 'active' : ''}`} onClick={() => setTypeFilter('All')}>
                        All
                    </button>
                    <button className={`tab-btn ${typeFilter === 'OBR' ? 'active' : ''}`} onClick={() => setTypeFilter('OBR')}>
                        OBR
                    </button>
                    <button className={`tab-btn ${typeFilter === 'JEV' ? 'active' : ''}`} onClick={() => setTypeFilter('JEV')}>
                        JEV
                    </button>
                </div>

                <div className="tab-buttons">
                    <button
                        className={`tab-btn ${activeTab === 'pending' ? 'active' : ''}`}
                        onClick={() => {
                            if (!canViewPending) return
                            setActiveTab('pending')
                            setSelectedRows([])
                        }}
                        disabled={!canViewPending}
                    >
                        Pending
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'final' ? 'active' : ''}`}
                        onClick={() => {
                            if (!canViewFinal) return
                            setActiveTab('final')
                            setSelectedRows([])
                        }}
                        disabled={!canViewFinal}
                    >
                        Final Approval
                    </button>
                </div>

                <div className="position-relative" ref={filterRef}>
                    <button className="btn btn-light rounded-pill" onClick={() => setShowFilter(!showFilter)}>
                        <i className="bi bi-funnel me-1"></i>
                        Filter
                    </button>

                    {showFilter && (
                        <div className="position-absolute end-0 mt-2 p-3 bg-white rounded-4 shadow" style={{ width: '260px', zIndex: 10 }}>
                            <div className="fw-semibold mb-2">Date Range</div>

                            <div className="mb-2">
                                <label className="form-label small text-muted">From</label>
                                <input type="date" className="form-control form-control-sm" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                            </div>

                            <div className="mb-3">
                                <label className="form-label small text-muted">To</label>
                                <input type="date" className="form-control form-control-sm" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                            </div>

                            <div className="d-flex justify-content-between">
                                <button
                                    className="btn btn-sm btn-light"
                                    onClick={() => {
                                        setStartDate('')
                                        setEndDate('')
                                        setTypeFilter('All')
                                    }}
                                >
                                    Clear
                                </button>

                                <button className="btn btn-sm btn-primary" onClick={() => setShowFilter(false)}>
                                    Apply
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default ApprovalFilters
