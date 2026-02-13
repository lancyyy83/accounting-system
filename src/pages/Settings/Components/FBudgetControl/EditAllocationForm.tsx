import { useState, useEffect } from 'react'
import { API_BASE_URL } from '../../../../config/api'
import SuccessModal from '../../../../components/SuccessModal'

interface Department {
    dept_id: string
    dept_name: string
}

interface BudgetAllocation {
    id: number
    fund_id: number
    dept_id: string
    allocated_amount: number
    start_date: string
    end_date: string
    fund_name?: string
    total_budget_amount?: number
}

interface EditAllocationFormProps {
    allocation: BudgetAllocation
    onSuccess?: () => void
    onCancel: () => void
}

function EditAllocationForm({ allocation, onSuccess, onCancel }: EditAllocationFormProps) {
    const [formData, setFormData] = useState({
        dept_id: allocation.dept_id,
        allocated_amount: '',
        start_date: allocation.start_date.split('T')[0],
        end_date: allocation.end_date.split('T')[0],
    })

    const [departments, setDepartments] = useState<Department[]>([])
    const [existingAllocations, setExistingAllocations] = useState<any[]>([])
    const [fundData, setFundData] = useState<any>(null)
    const [errors, setErrors] = useState<Partial<typeof formData>>({})
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [showSuccessModal, setShowSuccessModal] = useState(false)

    const formatNumberWithCommas = (value: string | number): string => {
        const cleanValue = value.toString().replace(/[^\d.]/g, '')
        const parts = cleanValue.split('.')
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',')
        return parts.length > 1 ? parts[0] + '.' + parts[1].slice(0, 2) : parts[0]
    }

    useEffect(() => {
        fetchDepartments()
        fetchFundData()
        fetchExistingAllocations()
        setFormData({
            dept_id: allocation.dept_id,
            allocated_amount: formatNumberWithCommas(allocation.allocated_amount),
            start_date: allocation.start_date.split('T')[0],
            end_date: allocation.end_date.split('T')[0],
        })
    }, [allocation])

    const fetchDepartments = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/departments')
            if (!response.ok) throw new Error('Failed to fetch departments')
            const data = await response.json()
            setDepartments(data.filter((dept: Department) => dept.dept_id))
        } catch (error) {
            console.error('Error fetching departments:', error)
        }
    }

    const fetchFundData = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/funds`)
            if (!response.ok) throw new Error('Failed to fetch fund data')
            const data = await response.json()
            const fund = data.find((f: any) => f.fund_id === allocation.fund_id)
            setFundData(fund)
        } catch (error) {
            console.error('Error fetching fund data:', error)
        }
    }

    const fetchExistingAllocations = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/budget-allocations/fund/${allocation.fund_id}`)
            if (!response.ok) throw new Error('Failed to fetch allocations')
            const data = await response.json()
            // Exclude current allocation from the total
            setExistingAllocations(data.filter((a: any) => a.id !== allocation.id))
        } catch (error) {
            console.error('Error fetching allocations:', error)
        }
    }

    const getTotalAllocated = () => {
        return existingAllocations.reduce((sum, a) => sum + parseFloat(a.allocated_amount.toString()), 0)
    }

    const getRemainingBudget = () => {
        if (!fundData) return 0
        return fundData.total_budget_amount - getTotalAllocated()
    }

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'PHP',
        }).format(amount)
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target

        if (name === 'allocated_amount') {
            const formatted = formatNumberWithCommas(value)
            setFormData((prev) => ({ ...prev, [name]: formatted }))
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }))
        }

        if (errors[name as keyof typeof formData]) {
            setErrors((prev) => ({ ...prev, [name]: '' }))
        }
    }

    const validateForm = (): boolean => {
        const newErrors: Partial<typeof formData> = {}

        if (!formData.dept_id) newErrors.dept_id = 'Department is required'
        if (!formData.allocated_amount.trim()) newErrors.allocated_amount = 'Allocated amount is required'
        else {
            const numericValue = parseFloat(formData.allocated_amount.replace(/,/g, ''))
            if (isNaN(numericValue) || numericValue <= 0) {
                newErrors.allocated_amount = 'Please enter a valid amount greater than 0'
            } else if (fundData && numericValue > getRemainingBudget()) {
                newErrors.allocated_amount = `Amount exceeds available budget of ${formatCurrency(getRemainingBudget())}`
            }
        }
        if (!formData.start_date) newErrors.start_date = 'Start date is required'
        if (!formData.end_date) newErrors.end_date = 'End date is required'
        else if (formData.start_date && new Date(formData.end_date) < new Date(formData.start_date)) {
            newErrors.end_date = 'End date must be after start date'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!validateForm()) return

        setIsSubmitting(true)

        try {
            const response = await fetch(`${API_BASE_URL}/budget-allocations/${allocation.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    fund_id: allocation.fund_id,
                    dept_id: formData.dept_id,
                    allocated_amount: parseFloat(formData.allocated_amount.replace(/,/g, '')),
                    start_date: formData.start_date,
                    end_date: formData.end_date,
                }),
            })

            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.details || 'Failed to update budget allocation')
            }

            const data = await response.json()
            console.log('Budget allocation updated:', data)

            setShowSuccessModal(true)
        } catch (error) {
            console.error('Error updating budget allocation:', error)
            alert(error instanceof Error ? error.message : 'Failed to update budget allocation')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="settings-card p-4">
            <h4 className="text bold mb-4">Edit Budget Allocation</h4>

            {/* Budget Summary */}
            {fundData && (
                <div className="row mb-4">
                    <div className="col-md-4">
                        <div className="p-3 bg-light rounded">
                            <small className="text-muted d-block mb-1">Total Budget</small>
                            <h6 className="text bold mb-0">{formatCurrency(fundData.total_budget_amount)}</h6>
                        </div>
                    </div>
                    <div className="col-md-4">
                        <div className="p-3 bg-light rounded">
                            <small className="text-muted d-block mb-1">Other Allocations</small>
                            <h6 className="text bold mb-0">{formatCurrency(getTotalAllocated())}</h6>
                        </div>
                    </div>
                    <div className="col-md-4">
                        <div className={`p-3 rounded ${getRemainingBudget() < 0 ? 'bg-danger bg-opacity-10' : 'bg-success bg-opacity-10'}`}>
                            <small className={`d-block mb-1 ${getRemainingBudget() < 0 ? 'text-danger' : 'text-white'}`} style={{ fontWeight: 500 }}>
                                Available Budget
                            </small>
                            <h6 className={`text bold mb-0 ${getRemainingBudget() < 0 ? 'text-danger' : 'text-white'}`}>{formatCurrency(getRemainingBudget())}</h6>
                        </div>
                    </div>
                </div>
            )}

            <SuccessModal
                isOpen={showSuccessModal}
                onClose={() => {
                    setShowSuccessModal(false)
                    if (onSuccess) onSuccess()
                }}
                title="Success!"
                message="Budget allocation has been updated successfully."
            />

            <form onSubmit={handleSubmit}>
                <div className="row">
                    {/* Allocation ID (Read-only) */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="id">Allocation ID</label>
                            <input type="text" id="id" className="form-control" value={allocation.id} disabled />
                        </div>
                    </div>

                    {/* Department */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="dept_id">Department *</label>
                            <select id="dept_id" name="dept_id" className={`form-control ${errors.dept_id ? 'error' : ''}`} value={formData.dept_id} onChange={handleChange}>
                                <option value="">Select Department</option>
                                {departments.map((dept) => (
                                    <option key={dept.dept_id} value={dept.dept_id}>
                                        {dept.dept_name}
                                    </option>
                                ))}
                            </select>
                            {errors.dept_id && <span className="error-message">{errors.dept_id}</span>}
                        </div>
                    </div>

                    {/* Allocated Amount */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="allocated_amount">Allocated Amount *</label>
                            <input type="text" id="allocated_amount" name="allocated_amount" className={`form-control ${errors.allocated_amount ? 'error' : ''}`} value={formData.allocated_amount} onChange={handleChange} placeholder="Enter allocated amount (e.g., 1,000,000)" />
                            {errors.allocated_amount && <span className="error-message">{errors.allocated_amount}</span>}
                        </div>
                    </div>

                    {/* Start Date */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="start_date">Start Date *</label>
                            <input type="date" id="start_date" name="start_date" className={`form-control ${errors.start_date ? 'error' : ''}`} value={formData.start_date} onChange={handleChange} />
                            {errors.start_date && <span className="error-message">{errors.start_date}</span>}
                        </div>
                    </div>

                    {/* End Date */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="end_date">End Date *</label>
                            <input type="date" id="end_date" name="end_date" className={`form-control ${errors.end_date ? 'error' : ''}`} value={formData.end_date} onChange={handleChange} />
                            {errors.end_date && <span className="error-message">{errors.end_date}</span>}
                        </div>
                    </div>
                </div>

                <div className="form-actions mt-4">
                    <button type="submit" className="btn btn-primary me-3" disabled={isSubmitting}>
                        {isSubmitting ? 'Updating...' : 'Update Allocation'}
                    </button>
                    <button type="button" className="btn btn-outline-primary" onClick={onCancel}>
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    )
}

export default EditAllocationForm
