import { API_BASE_URL } from '../../../../config/api'
import { useState, useEffect } from 'react'
import SuccessModal from '../../../../components/SuccessModal'

interface Department {
    dept_id: string
    dept_name: string
    status: number
}

interface EditDepartmentFormProps {
    department: Department
    onSuccess?: () => void
    onCancel: () => void
}

function EditDepartmentForm({ department, onSuccess, onCancel }: EditDepartmentFormProps) {
    const [formData, setFormData] = useState({
        dept_name: department.dept_name,
        status: department.status.toString(),
    })

    const [errors, setErrors] = useState<Partial<typeof formData>>({})
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [showSuccessModal, setShowSuccessModal] = useState(false)

    useEffect(() => {
        setFormData({
            dept_name: department.dept_name,
            status: department.status.toString(),
        })
    }, [department])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
        if (errors[name as keyof typeof formData]) {
            setErrors((prev) => ({ ...prev, [name]: '' }))
        }
    }

    const validateForm = (): boolean => {
        const newErrors: Partial<typeof formData> = {}

        if (!formData.dept_name.trim()) newErrors.dept_name = 'Department name is required'

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!validateForm()) return

        setIsSubmitting(true)

        try {
            const response = await fetch(`${API_BASE_URL}/departments/${department.dept_id}`, {
                method: 'PUT',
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
                throw new Error(errorData.details || 'Failed to update department')
            }

            const data = await response.json()
            console.log('Department updated:', data)

            setShowSuccessModal(true)
        } catch (error) {
            console.error('Error updating department:', error)
            alert(error instanceof Error ? error.message : 'Failed to update department')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="settings-card p-4">
            <h4 className="text bold mb-4">Edit Department</h4>

            <SuccessModal
                isOpen={showSuccessModal}
                onClose={() => {
                    setShowSuccessModal(false)
                    if (onSuccess) onSuccess()
                }}
                title="Success!"
                message="Department has been updated successfully."
            />

            <form onSubmit={handleSubmit}>
                <div className="row">
                    {/* Department ID (Read-only) */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="dept_id">Department ID</label>
                            <input type="text" id="dept_id" className="form-control" value={department.dept_id} disabled />
                        </div>
                    </div>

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
                        {isSubmitting ? 'Updating...' : 'Update Department'}
                    </button>
                    <button type="button" className="btn btn-outline-primary" onClick={onCancel}>
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    )
}

export default EditDepartmentForm
