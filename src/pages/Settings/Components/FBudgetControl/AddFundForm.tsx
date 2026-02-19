import { API_BASE_URL } from '../../../../config/api'
import { useState, useEffect } from 'react'
import SuccessModal from '../../../../components/SuccessModal'

interface Branch {
    branch_id: string
    branch_name: string
}

interface FundFormData {
    fund_name: string
    fund_type: string
    total_budget_amount: string
    branch_id: string
}

interface AddFundFormProps {
    onSuccess?: () => void
    onCancel?: () => void
}

function AddFundForm({ onSuccess, onCancel }: AddFundFormProps) {
    const [formData, setFormData] = useState<FundFormData>({
        fund_name: '',
        fund_type: 'Operation',
        total_budget_amount: '',
        branch_id: '',
    })

    const [branches, setBranches] = useState<Branch[]>([])
    const [errors, setErrors] = useState<Partial<FundFormData>>({})
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [showSuccessModal, setShowSuccessModal] = useState(false)

    useEffect(() => {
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
        fetchBranches()
    }, [])

    const formatNumberWithCommas = (value: string): string => {
        // Remove all non-digit characters except decimal point
        const cleanValue = value.replace(/[^\d.]/g, '')

        // Split into integer and decimal parts
        const parts = cleanValue.split('.')

        // Format integer part with commas
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',')

        // Rejoin with decimal part if exists (limit to 2 decimal places)
        return parts.length > 1 ? parts[0] + '.' + parts[1].slice(0, 2) : parts[0]
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target

        if (name === 'total_budget_amount') {
            const formatted = formatNumberWithCommas(value)
            setFormData((prev) => ({ ...prev, [name]: formatted }))
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }))
        }

        if (errors[name as keyof FundFormData]) {
            setErrors((prev) => ({ ...prev, [name]: '' }))
        }
    }

    const validateForm = (): boolean => {
        const newErrors: Partial<FundFormData> = {}

        if (!formData.fund_name.trim()) newErrors.fund_name = 'Fund name is required'
        if (!formData.total_budget_amount.trim()) newErrors.total_budget_amount = 'Total budget amount is required'
        else {
            const numericValue = parseFloat(formData.total_budget_amount.replace(/,/g, ''))
            if (isNaN(numericValue) || numericValue < 0) {
                newErrors.total_budget_amount = 'Please enter a valid amount'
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
            const response = await fetch(`${API_BASE_URL}/funds`, {
                method: 'POST',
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
                throw new Error(errorData.details || 'Failed to create fund')
            }

            const data = await response.json()
            console.log('Fund created:', data)

            setShowSuccessModal(true)
            setFormData({
                fund_name: '',
                fund_type: 'Operation',
                total_budget_amount: '',
                branch_id: '',
            })
        } catch (error) {
            console.error('Error creating fund:', error)
            alert(error instanceof Error ? error.message : 'Failed to create fund')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="settings-card p-4">
            <h4 className="text bold mb-4">Add New Fund</h4>

            <SuccessModal
                isOpen={showSuccessModal}
                onClose={() => {
                    setShowSuccessModal(false)
                    if (onSuccess) onSuccess()
                }}
                title="Success!"
                message="Fund has been created successfully."
            />

            <form onSubmit={handleSubmit}>
                <div className="row">
                    {/* Fund Name */}
                    <div className="col-md-4">
                        <div className="form-group">
                            <label htmlFor="fund_name">Fund Name *</label>
                            <input type="text" id="fund_name" name="fund_name" className={`form-control ${errors.fund_name ? 'error' : ''}`} value={formData.fund_name} onChange={handleChange} placeholder="Enter fund name" />
                            {errors.fund_name && <span className="error-message">{errors.fund_name}</span>}
                        </div>
                    </div>

                    {/* Fund Type */}
                    <div className="col-md-3">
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

                    {/* Total Budget Amount */}
                    <div className="col-md-3">
                        <div className="form-group">
                            <label htmlFor="total_budget_amount">Total Budget Amount *</label>
                            <input type="text" id="total_budget_amount" name="total_budget_amount" className={`form-control ${errors.total_budget_amount ? 'error' : ''}`} value={formData.total_budget_amount} onChange={handleChange} placeholder="Enter total budget amount" />
                            {errors.total_budget_amount && <span className="error-message">{errors.total_budget_amount}</span>}
                        </div>
                    </div>
                </div>

                <div className="form-actions mt-4">
                    <button type="submit" className="btn btn-primary me-3" disabled={isSubmitting}>
                        {isSubmitting ? 'Creating...' : 'Create Fund'}
                    </button>
                    {onCancel && (
                        <button type="button" className="btn btn-outline-primary" onClick={onCancel}>
                            Cancel
                        </button>
                    )}
                </div>
            </form>
        </div>
    )
}

export default AddFundForm
