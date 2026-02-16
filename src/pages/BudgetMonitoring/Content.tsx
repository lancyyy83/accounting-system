import { useState, useEffect } from 'react'
import type { BudgetItem, Department, Fund, BudgetUsage } from './types'
import BudgetHeader from './BudgetHeader'
import BudgetFilters from './BudgetFilters'
import ExpenseTable from './ExpenseTable'
import ObligationDetailsModal from './ObligationDetailsModal'
import JevDetailsModal from './JevDetailsModal'

function Content() {
    const [search, setSearch] = useState('')
    const [viewingItem, setViewingItem] = useState<any | null>(null)
    const [departments, setDepartments] = useState<Department[]>([])
    const [funds, setFunds] = useState<Fund[]>([])
    const [selectedFundId, setSelectedFundId] = useState('')
    const [selectedDeptId, setSelectedDeptId] = useState('')
    const [selectedStatus, setSelectedStatus] = useState('')
    const [data, setData] = useState<BudgetItem[]>([])
    const [budgetUsage, setBudgetUsage] = useState<BudgetUsage | null>(null)
    const [loading, setLoading] = useState(false)
    const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set())
    const [viewingJev, setViewingJev] = useState<any | null>(null)
    const [currentPage, setCurrentPage] = useState(1)
    const itemsPerPage = 10

    useEffect(() => {
        fetchFunds()
        fetchDepartments()
    }, [])

    useEffect(() => {
        // Fetch departments filtered by selected fund
        fetchDepartments()
    }, [selectedFundId])

    useEffect(() => {
        // Clear checked items when status filter changes away from Pending
        if (selectedStatus !== '0') {
            setCheckedItems(new Set())
        }
    }, [selectedStatus])

    useEffect(() => {
        if (selectedFundId || selectedDeptId || search || selectedStatus) {
            fetchExpenses()
        } else {
            setData([])
        }
    }, [selectedFundId, selectedDeptId, search, selectedStatus])

    useEffect(() => {
        // Reset to page 1 when filters change
        setCurrentPage(1)
    }, [selectedFundId, selectedDeptId, search, selectedStatus])

    useEffect(() => {
        if (selectedFundId) {
            fetchBudgetUsage()
        } else {
            setBudgetUsage(null)
        }
    }, [selectedFundId, selectedDeptId])

    const fetchDepartments = async () => {
        try {
            const params = new URLSearchParams()
            if (selectedFundId) {
                params.append('fundId', selectedFundId)
            }
            
            const url = `http://localhost:3001/api/budget-monitoring/departments-by-fund?${params}`
            const response = await fetch(url)
            const data = await response.json()
            setDepartments(data)
        } catch (error) {
            console.error('Error fetching departments:', error)
        }
    }

    const fetchFunds = async () => {
        try {
            const response = await fetch('http://localhost:3001/api/funds')
            const data = await response.json()
            setFunds(data)
        } catch (error) {
            console.error('Error fetching funds:', error)
        }
    }

    const fetchExpenses = async () => {
        try {
            setLoading(true)
            const params = new URLSearchParams()
            if (selectedFundId) params.append('fundId', selectedFundId)
            if (selectedDeptId) params.append('deptId', selectedDeptId)
            if (search) params.append('search', search)
            if (selectedStatus !== '') params.append('status', selectedStatus)

            const response = await fetch(
                `http://localhost:3001/api/budget-monitoring/expenses?${params}`
            )
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }
            
            const data = await response.json()
            setData(data)
        } catch (error) {
            console.error('Error fetching expenses:', error)
            setData([])
        } finally {
            setLoading(false)
        }
    }

    const fetchBudgetUsage = async () => {
        try {
            const params = new URLSearchParams()
            if (selectedFundId) params.append('fundId', selectedFundId)
            if (selectedDeptId) params.append('deptId', selectedDeptId)

            const response = await fetch(`http://localhost:3001/api/budget-monitoring/budget-usage?${params}`)
            const data = await response.json()
            setBudgetUsage(data)
        } catch (error) {
            console.error('Error fetching budget usage:', error)
            setBudgetUsage(null)
        }
    }

    const handleViewDetails = async (item: BudgetItem) => {
        try {
            const response = await fetch(
                `http://localhost:3001/api/budget-monitoring/expenses/${item.id}`
            )
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }
            
            const details = await response.json()
            setViewingItem(details)
        } catch (error) {
            console.error('Error fetching expense details:', error)
            alert('Failed to load expense details. Please try again.')
        }
    }

    const handleViewJev = async (jevId: string) => {
        try {
            // Close the OBR modal to avoid overlapping
            setViewingItem(null)
            
            const response = await fetch(
                `http://localhost:3001/api/budget-monitoring/jev/${jevId}`
            )
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }
            
            const details = await response.json()
            setViewingJev(details)
        } catch (error) {
            console.error('Error fetching JEV details:', error)
            alert('Failed to load JEV details. Please try again.')
        }
    }

    const handleCheckboxChange = (itemId: string) => {
        setCheckedItems(prev => {
            const newSet = new Set(prev)
            if (newSet.has(itemId)) {
                newSet.delete(itemId)
            } else {
                newSet.add(itemId)
            }
            return newSet
        })
    }

    const handleCheckAll = () => {
        if (checkedItems.size === data.length) {
            setCheckedItems(new Set())
        } else {
            setCheckedItems(new Set(data.map(item => item.id)))
        }
    }

    // Calculate simulated approved amount from checked pending items
    const simulatedApprovedAmount = Array.from(checkedItems).reduce((sum, itemId) => {
        const item = data.find(d => d.id === itemId)
        return sum + (item?.amount || 0)
    }, 0)

    // Pagination calculations
    const totalPages = Math.ceil(data.length / itemsPerPage)
    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = startIndex + itemsPerPage
    const currentData = data.slice(startIndex, endIndex)

    const handlePageChange = (page: number) => {
        setCurrentPage(page)
    }

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1)
        }
    }

    const handlePreviousPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1)
        }
    }

    const handleRefresh = () => {
        if (selectedFundId || selectedDeptId || search || selectedStatus) {
            fetchExpenses()
        }
        if (selectedFundId) {
            fetchBudgetUsage()
        }
        fetchFunds()
        fetchDepartments()
    }

    return (
        <div className="page-surface flex-grow-1 d-flex flex-column">
            <div className="content-wrapper flex-grow-1 d-flex flex-column">
                <div className="budget-monitoring shadow-main flex-grow-1 d-flex flex-column">
                    <BudgetHeader 
                        budgetUsage={budgetUsage}
                        selectedDeptId={selectedDeptId}
                        selectedStatus={selectedStatus}
                        departments={departments}
                        simulatedApprovedAmount={simulatedApprovedAmount}
                        onRefresh={handleRefresh}
                    />

                    <BudgetFilters 
                        search={search}
                        setSearch={setSearch}
                        selectedFundId={selectedFundId}
                        setSelectedFundId={setSelectedFundId}
                        selectedDeptId={selectedDeptId}
                        setSelectedDeptId={setSelectedDeptId}
                        selectedStatus={selectedStatus}
                        setSelectedStatus={setSelectedStatus}
                        funds={funds}
                        departments={departments}
                    />

                    <div className="flex-grow-1 overflow-auto">
                        <ExpenseTable 
                            loading={loading}
                            data={currentData}
                            selectedStatus={selectedStatus}
                            selectedFundId={selectedFundId}
                            selectedDeptId={selectedDeptId}
                            checkedItems={checkedItems}
                            handleCheckAll={handleCheckAll}
                            handleCheckboxChange={handleCheckboxChange}
                            handleViewDetails={handleViewDetails}
                        />
                    </div>

                    {/* Pagination Controls */}
                    {data.length > 0 && (
                        <div className="pagination-controls">
                            <div className="pagination-info">
                                Showing {startIndex + 1} to {Math.min(endIndex, data.length)} of {data.length} entries
                            </div>
                            <nav aria-label="Page navigation">
                                <ul className="pagination">
                                    <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                        <button
                                            className="page-link"
                                            onClick={handlePreviousPage}
                                            disabled={currentPage === 1}
                                        >
                                            <i className="bi bi-chevron-left me-1"></i>
                                            Previous
                                        </button>
                                    </li>
                                    
                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                        <li key={page} className={`page-item ${currentPage === page ? 'active' : ''}`}>
                                            <button
                                                className="page-link"
                                                onClick={() => handlePageChange(page)}
                                            >
                                                {page}
                                            </button>
                                        </li>
                                    ))}

                                    <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                                        <button
                                            className="page-link"
                                            onClick={handleNextPage}
                                            disabled={currentPage === totalPages}
                                        >
                                            Next
                                            <i className="bi bi-chevron-right ms-1"></i>
                                        </button>
                                    </li>
                                </ul>
                            </nav>
                        </div>
                    )}

                    <ObligationDetailsModal 
                        viewingItem={viewingItem}
                        onClose={() => setViewingItem(null)}
                        onViewJev={handleViewJev}
                    />

                    <JevDetailsModal 
                        viewingJev={viewingJev}
                        onClose={() => setViewingJev(null)}
                    />
                </div>
            </div>
        </div>
    )
}

export default Content
