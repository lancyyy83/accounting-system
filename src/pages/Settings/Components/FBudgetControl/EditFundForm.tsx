import { API_BASE_URL } from '../../../../config/api'
import { useState, useEffect } from 'react'
import SuccessModal from '../../../../components/SuccessModal'

interface Fund {
    fund_id: number
    fund_name: string
    fund_type: string
    total_budget_amount: number
    branch_id?: string
}

interface Branch {
    branch_id: string
    branch_name: string
}

interface EditFundFormProps {
    fund: Fund
    onSuccess?: () => void
    onCancel: () => void
}

function EditFundForm({ fund, onSuccess, onCancel }: EditFundFormProps) {
    const [formData, setFormData] = useState({
        fund_name: fund.fund_name,
        fund_type: fund.fund_type || 'Operation',
        total_budget_amount: fund.total_budget_amount.toString(),
        branch_id: fund.branch_id || '',
    })

    const [branches, setBranches] = useState<Branch[]>([])
    const [existingAllocations, setExistingAllocations] = useState<any[]>([])
    const [errors, setErrors] = useState<Partial<typeof formData>>({})
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [showSuccessModal, setShowSuccessModal] = useState(false)

    useEffect(() => {
        fetchExistingAllocations()
        fetchBranches()
    }, [])

    const fetchBranches = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/branches`)
            if (response.ok) {
                const data = await response.json()
                setBranches(data)
            }
        } catch (error) {
            console.error('Error fetching branches:', error)
        }
    }

    const fetchExistingAllocations = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/budget-allocations/fund/${fund.fund_id}`)
            if (!response.ok) throw new Error('Failed to fetch allocations')
            const data = await response.json()
            setExistingAllocations(data)
        } catch (error) {
            console.error('Error fetching allocations:', error)
        }
    }

    const getTotalAllocated = () => {
        return existingAllocations.reduce((sum, allocation) => sum + parseFloat(allocation.allocated_amount.toString()), 0)
    }

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'PHP',
        }).format(amount)
    }

    const formatNumberWithCommas = (value: string | number): string => {
        // Convert to string and remove all non-digit characters except decimal point
        const cleanValue = value.toString().replace(/[^\d.]/g, '')

        // Split into integer and decimal parts
        const parts = cleanValue.split('.')

        // Format integer part with commas
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',')

        // Rejoin with decimal part if exists (limit to 2 decimal places)
        return parts.length > 1 ? parts[0] + '.' + parts[1].slice(0, 2) : parts[0]
    }

    useEffect(() => {
        setFormData({
            fund_name: fund.fund_name,
            fund_type: fund.fund_type || 'Operation',
            total_budget_amount: formatNumberWithCommas(fund.total_budget_amount),
            branch_id: fund.branch_id || '',
        })
    }, [fund])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target

        if (name === 'total_budget_amount') {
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

        if (!formData.fund_name.trim()) newErrors.fund_name = 'Fund name is required'
        if (!formData.total_budget_amount.trim()) newErrors.total_budget_amount = 'Total budget amount is required'
        else {
            const numericValue = parseFloat(formData.total_budget_amount.replace(/,/g, ''))
            if (isNaN(numericValue) || numericValue < 0) {
                newErrors.total_budget_amount = 'Please enter a valid amount'
            } else if (numericValue < getTotalAllocated()) {
                newErrors.total_budget_amount = `Budget cannot be less than already allocated amount of ${formatCurrency(getTotalAllocated())}`
            }
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!validateForm()) return

        setIsSubmitting(true)

        try {
            const response = await fetch(`${API_BASE_URL}/funds/${fund.fund_id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    fund_name: formData.fund_name,
                    fund_type: formData.fund_type,
                    total_budget_amount: parseFloat(formData.total_budget_amount.replace(/,/g, '')),
                    branch_id: formData.branch_id,
                }),
            })

            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.details || 'Failed to update fund')
            }

            const data = await response.json()
            console.log('Fund updated:', data)

            setShowSuccessModal(true)
        } catch (error) {
            console.error('Error updating fund:', error)
            alert(error instanceof Error ? error.message : 'Failed to update fund')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="settings-card p-4">
            <h4 className="text bold mb-4">Edit Fund</h4>

            {/* Budget Summary */}
            {existingAllocations.length > 0 && (
                <div className="alert alert-info mb-4">
                    <small className="d-block mb-1">
                        <strong>Current Allocations:</strong> {formatCurrency(getTotalAllocated())} already allocated to departments
                    </small>
                </div>
            )}

            <SuccessModal
                isOpen={showSuccessModal}
                onClose={() => {
                    setShowSuccessModal(false)
                    if (onSuccess) onSuccess()
                }}
                title="Success!"
                message="Fund has been updated successfully."
            />

            <form onSubmit={handleSubmit}>
                <div className="row g-3">
                    {/* Fund ID (Read-only) */}
                    <div className="col-md-2">
                        <div className="form-group">
                            <label htmlFor="fund_id">Fund ID</label>
                            <input type="text" id="fund_id" className="form-control" value={fund.fund_id} disabled />
                        </div>
                    </div>

                    {/* Fund Type */}
                    <div className="col-md-2">
                        <div className="form-group">
                            <label htmlFor="fund_type">Fund Type *</label>
                            <select id="fund_type" name="fund_type" className="form-control" value={formData.fund_type} onChange={handleChange}>
                                <option value="Charity">Charity</option>
                                <option value="Operation">Operation</option>
                                <option value="Price">Price</option>
                            </select>
                        </div>
                    </div>

                    {/* Branch Select */}
                    <div className="col-md-3">
                        <div className="form-group">
                            <label htmlFor="branch_id">Branch</label>
                            <select id="branch_id" name="branch_id" className="form-control" value={formData.branch_id} onChange={handleChange}>
                                <option value="">Select Branch...</option>
                                {branches.map((b) => (
                                    <option key={b.branch_id} value={b.branch_id}>
                                        {b.branch_name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Fund Name */}
                    <div className="col-md-3">
                        <div className="form-group">
                            <label htmlFor="fund_name">Fund Name *</label>
                            <input type="text" id="fund_name" name="fund_name" className={`form-control ${errors.fund_name ? 'error' : ''}`} value={formData.fund_name} onChange={handleChange} placeholder="Enter fund name" />
                            {errors.fund_name && <span className="error-message">{errors.fund_name}</span>}
                        </div>
                    </div>

                    {/* Total Budget Amount */}
                    <div className="col-md-2">
                        <div className="form-group">
                            <label htmlFor="total_budget_amount">Total Budget Amount *</label>
                            <input type="text" id="total_budget_amount" name="total_budget_amount" className={`form-control ${errors.total_budget_amount ? 'error' : ''}`} value={formData.total_budget_amount} onChange={handleChange} placeholder="Enter total budget amount" />
                            {errors.total_budget_amount && <span className="error-message">{errors.total_budget_amount}</span>}
                        </div>
                    </div>
                </div>

                <div className="form-actions mt-4">
                    <button type="submit" className="btn btn-primary me-3" disabled={isSubmitting}>
                        {isSubmitting ? 'Updating...' : 'Update Fund'}
                    </button>
                    <button type="button" className="btn btn-outline-primary" onClick={onCancel}>
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    )
}

export default EditFundForm
