import { API_BASE_URL } from '../../../../config/api'
import { useState } from 'react'
import SuccessModal from '../../../../components/SuccessModal'

interface DepartmentFormData {
    dept_name: string
    status: string
}

interface AddDepartmentFormProps {
    onSuccess?: () => void
    onCancel?: () => void
}

function AddDepartmentForm({ onSuccess, onCancel }: AddDepartmentFormProps) {
    const [formData, setFormData] = useState<DepartmentFormData>({
        dept_name: '',
        status: '1',
    })

    const [errors, setErrors] = useState<Partial<DepartmentFormData>>({})
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [showSuccessModal, setShowSuccessModal] = useState(false)

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
        if (errors[name as keyof DepartmentFormData]) {
            setErrors((prev) => ({ ...prev, [name]: '' }))
        }
    }

    const validateForm = (): boolean => {
        const newErrors: Partial<DepartmentFormData> = {}

        if (!formData.dept_name.trim()) newErrors.dept_name = 'Department name is required'

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!validateForm()) return

        setIsSubmitting(true)

        try {
            const response = await fetch(`${API_BASE_URL}/departments`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...formData,
                    status: parseInt(formData.status),
                }),
            })

            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.details || 'Failed to create department')
            }

            const data = await response.json()
            console.log('Department created:', data)

            setShowSuccessModal(true)
            setFormData({
                dept_name: '',
                status: '1',
            })
        } catch (error) {
            console.error('Error creating department:', error)
            alert(error instanceof Error ? error.message : 'Failed to create department')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="settings-card p-4">
            <h4 className="text bold mb-4">Add New Department</h4>

            <SuccessModal
                isOpen={showSuccessModal}
                onClose={() => {
                    setShowSuccessModal(false)
                    if (onSuccess) onSuccess()
                }}
                title="Success!"
                message="Department has been created successfully."
            />

            <form onSubmit={handleSubmit}>
                <div className="row">
                    {/* Department Name */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="dept_name">Department Name *</label>
                            <input type="text" id="dept_name" name="dept_name" className={`form-control ${errors.dept_name ? 'error' : ''}`} value={formData.dept_name} onChange={handleChange} placeholder="Enter department name" />
                            {errors.dept_name && <span className="error-message">{errors.dept_name}</span>}
                        </div>
                    </div>

                    {/* Status */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="status">Status *</label>
                            <select id="status" name="status" className="form-control" value={formData.status} onChange={handleChange}>
                                <option value="1">Active</option>
                                <option value="0">Inactive</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="form-actions mt-4">
                    <button type="submit" className="btn btn-primary me-3" disabled={isSubmitting}>
                        {isSubmitting ? 'Creating...' : 'Create Department'}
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

export default AddDepartmentForm
