import { Tooltip } from 'react-tooltip'
import type { BudgetUsage, Department } from './types'

interface BudgetHeaderProps {
    budgetUsage: BudgetUsage | null
    selectedDeptId: string
    selectedStatus: string
    departments: Department[]
    simulatedApprovedAmount: number
    onRefresh: () => void
}

function BudgetHeader({ 
    budgetUsage, 
    selectedDeptId, 
    selectedStatus,
    departments, 
    simulatedApprovedAmount,
    onRefresh
}: BudgetHeaderProps) {
    return (
        <div className="mb-4">
            <div className="mb-3 d-flex justify-content-between align-items-center">
                <div>
                    <h5 className="text bold mb-0">Budget Monitoring</h5>
                    <small className="text-muted">
                        Track Expenses and Manage Allocated Budget
                    </small>
                </div>
                <button
                    className="btn btn-outline-primary btn-sm"
                    style={{ height: '38px' }}
                    onClick={onRefresh}
                    title="Refresh data"
                >
                    <i className="bi bi-arrow-clockwise"></i>
                    Refresh
                </button>
            </div>

            <div className="d-flex gap-4 align-items-center justify-content-end">
                {budgetUsage && (
                    <>
                        <div style={{ minWidth: '200px' }}>
                            <small className="text-muted d-block text-end">
                                Total Budget - {budgetUsage.fundName}
                            </small>
                            <div className="fw-semibold fs-5 text-end">
                                ₱ {budgetUsage.totalBudget.toLocaleString()}
                            </div>
                        </div>
                        
                        {selectedDeptId && (
                            <>
                                <div style={{ borderLeft: '2px solid #dee2e6', height: '40px' }}></div>
                                <div style={{ width: '320px', minWidth: '320px' }}>
                                    <small className="text-muted d-block text-end" style={{ 
                                        whiteSpace: 'nowrap',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis'
                                    }}>
                                        Allocated Budget - {departments.find(d => d.dept_id === selectedDeptId)?.dept_name || 'Department'}
                                    </small>
                                    <div className="fw-semibold text-end">
                                        <span className={selectedStatus === '0' && simulatedApprovedAmount > 0 ? 'text-warning' : ''}>
                                            ₱ {(budgetUsage.approvedAmount + (selectedStatus === '0' ? simulatedApprovedAmount : 0)).toLocaleString()}
                                        </span>{' '}
                                        / ₱ {budgetUsage.allocatedBudget.toLocaleString()}
                                    </div>
                                    
                                    {/* Multi-layered Progress Bar */}
                                    <div 
                                        className="position-relative mt-2 ms-auto" 
                                        style={{ width: '220px', height: '24px' }}
                                        data-tooltip-id="budget-breakdown"
                                    >
                                        {/* Progress Bar Container */}
                                        <div style={{ width: '100%', height: '100%', backgroundColor: '#e9ecef', borderRadius: '4px', position: 'relative' }}>
                                            {/* Approved (Gray) - includes simulated */}
                                            <div
                                                className="position-absolute"
                                                style={{
                                                    width: `${Math.min(100, ((budgetUsage.approvedAmount + simulatedApprovedAmount) / budgetUsage.allocatedBudget) * 100)}%`,
                                                    height: '100%',
                                                    backgroundColor: '#6c757d',
                                                    borderRadius: '4px',
                                                    transition: 'width 0.3s ease'
                                                }}
                                            />
                                            
                                            {/* Paid via Credit (Red) - liabilities */}
                                            <div
                                                className="position-absolute"
                                                style={{
                                                    width: `${Math.min(100, (budgetUsage.paidViaCredit / budgetUsage.allocatedBudget) * 100)}%`,
                                                    height: '100%',
                                                    backgroundColor: '#dc3545',
                                                    borderRadius: '4px',
                                                    transition: 'width 0.3s ease'
                                                }}
                                            />
                                            
                                            {/* Paid via Debit (Green) - no liabilities */}
                                            <div
                                                className="position-absolute"
                                                style={{
                                                    width: `${Math.min(100, (budgetUsage.paidViaDebit / budgetUsage.allocatedBudget) * 100)}%`,
                                                    height: '100%',
                                                    backgroundColor: '#28a745',
                                                    borderRadius: '4px',
                                                    transition: 'width 0.3s ease'
                                                }}
                                            />
                                        </div>
                                    </div>
                                    
                                    <Tooltip 
                                        id="budget-breakdown" 
                                        place="bottom-end"
                                        offset={10}
                                        style={{ 
                                            fontSize: '0.75rem', 
                                            zIndex: 9999,
                                            maxWidth: '320px',
                                            padding: '12px',
                                            backgroundColor: '#212529',
                                            borderRadius: '8px',
                                            boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                                        }}
                                    >
                                        <div style={{ whiteSpace: 'nowrap' }}>
                                            <div className="fw-bold mb-2 pb-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.2)' }}>
                                                Budget Breakdown
                                            </div>
                                            <div className="d-flex justify-content-between gap-4 mb-1">
                                                <span>Allocated Budget:</span>
                                                <span className="fw-semibold">₱{budgetUsage.allocatedBudget.toLocaleString()}</span>
                                            </div>
                                            <div className="d-flex justify-content-between gap-4 mb-1">
                                                <span>
                                                    <span style={{ display: 'inline-block', width: '10px', height: '10px', backgroundColor: '#6c757d', borderRadius: '2px', marginRight: '6px' }}></span>
                                                    Approved:
                                                </span>
                                                <span className="fw-semibold">₱{budgetUsage.approvedAmount.toLocaleString()}</span>
                                            </div>
                                            {simulatedApprovedAmount > 0 && (
                                                <div className="d-flex justify-content-between gap-4 mb-1" style={{ color: '#ffc107' }}>
                                                    <span style={{ paddingLeft: '16px' }}>+ Simulated:</span>
                                                    <span className="fw-semibold">₱{simulatedApprovedAmount.toLocaleString()}</span>
                                                </div>
                                            )}
                                            <div className="d-flex justify-content-between gap-4 mb-1">
                                                <span>
                                                    <span style={{ display: 'inline-block', width: '10px', height: '10px', backgroundColor: '#28a745', borderRadius: '2px', marginRight: '6px' }}></span>
                                                    Paid (Debit):
                                                </span>
                                                <span className="fw-semibold">₱{budgetUsage.paidViaDebit.toLocaleString()}</span>
                                            </div>
                                            <div className="d-flex justify-content-between gap-4 mb-1">
                                                <span>
                                                    <span style={{ display: 'inline-block', width: '10px', height: '10px', backgroundColor: '#dc3545', borderRadius: '2px', marginRight: '6px' }}></span>
                                                    Paid (Credit):
                                                </span>
                                                <span className="fw-semibold">₱{budgetUsage.paidViaCredit.toLocaleString()}</span>
                                            </div>
                                            <div className="pt-2 mt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.2)' }}>
                                                <div className="d-flex justify-content-between gap-4">
                                                    <span>Remaining:</span>
                                                    <span className="fw-semibold">₱{(budgetUsage.allocatedBudget - budgetUsage.approvedAmount - simulatedApprovedAmount).toLocaleString()}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </Tooltip>
                                    
                                    {/* Legend */}
                                    <div className="d-flex gap-2 mt-2 ms-auto flex-nowrap" style={{ fontSize: '0.65rem', width: '220px' }}>
                                        <div className="d-flex align-items-center gap-1 flex-shrink-0">
                                            <div style={{ width: '8px', height: '8px', backgroundColor: '#6c757d', borderRadius: '2px' }}></div>
                                            <span>Approved</span>
                                        </div>
                                        <div className="d-flex align-items-center gap-1 flex-shrink-0">
                                            <div style={{ width: '8px', height: '8px', backgroundColor: '#28a745', borderRadius: '2px' }}></div>
                                            <span>Paid (Debit)</span>
                                        </div>
                                        <div className="d-flex align-items-center gap-1 flex-shrink-0">
                                            <div style={{ width: '8px', height: '8px', backgroundColor: '#dc3545', borderRadius: '2px' }}></div>
                                            <span>Paid (Credit)</span>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}
                    </>
                )}
                {!budgetUsage && (
                    <div className="text-end">
                        <small className="text-muted">Select a fund to view budget</small>
                    </div>
                )}
            </div>
        </div>
    )
}

export default BudgetHeader
