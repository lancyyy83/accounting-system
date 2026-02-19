import { useState } from 'react'
import SuccessModal from '../../../../components/SuccessModal'

interface VendorFormData {
    supplier_code: string
    company_name: string
    address: string
    tin: string
    contact_person: string
    phone_number: string
    fax_number: string
    email: string
    terms: string
    account_group: string
    status: string
    tax_category: string
    is_active: boolean
}

interface AddVendorFormProps {
    onSuccess?: () => void
    onCancel?: () => void
}

function AddVendorForm({ onSuccess, onCancel }: AddVendorFormProps) {
    const [formData, setFormData] = useState<VendorFormData>({
        supplier_code: '',
        company_name: '',
        address: '',
        tin: '',
        contact_person: '',
        phone_number: '',
        fax_number: '',
        email: '',
        terms: '',
        account_group: 'regular',
        status: 'active',
        tax_category: '',
        is_active: true,
    })

    const [errors, setErrors] = useState<Partial<VendorFormData>>({})
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [showSuccessModal, setShowSuccessModal] = useState(false)

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target
        const inputValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value

        setFormData((prev) => ({ ...prev, [name]: inputValue }))
        if (errors[name as keyof VendorFormData]) {
            setErrors((prev) => ({ ...prev, [name]: '' }))
        }
    }

    const validateForm = (): boolean => {
        const newErrors: Partial<VendorFormData> = {}

        if (!formData.company_name.trim()) newErrors.company_name = 'Company name is required'
        if (!formData.address.trim()) newErrors.address = 'Address is required'
        if (!formData.tin.trim()) newErrors.tin = 'TIN is required'
        if (!formData.contact_person.trim()) newErrors.contact_person = 'Contact person is required'
        if (!formData.phone_number.trim()) newErrors.phone_number = 'Phone number is required'
        if (!formData.email.trim()) newErrors.email = 'Email address is required'
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
            newErrors.email = 'Please enter a valid email address'
        if (!formData.terms.trim()) newErrors.terms = 'Terms is required'
        if (!formData.account_group) newErrors.account_group = 'Account group is required'
        if (!formData.tax_category) newErrors.tax_category = 'Tax category is required'

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!validateForm()) return

        setIsSubmitting(true)

        try {
            console.log('Form data:', formData)
            setShowSuccessModal(true)
            setFormData({
                supplier_code: '',
                company_name: '',
                address: '',
                tin: '',
                contact_person: '',
                phone_number: '',
                fax_number: '',
                email: '',
                terms: '',
                account_group: 'regular',
                status: 'active',
                tax_category: '',
                is_active: true,
            })
        } catch (error) {
            console.error('Error creating vendor:', error)
            alert(error instanceof Error ? error.message : 'Failed to create vendor')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="settings-card p-4">
            <h4 className="text bold mb-4">Add New Vendor/Supplier</h4>
                            <SuccessModal
                                isOpen={showSuccessModal}
                                onClose={() => {
                                    setShowSuccessModal(false)
                                    if (onSuccess) onSuccess()
                                }}
                                title="Success!"
                                message="Vendor has been created successfully."
                            />

                            <form onSubmit={handleSubmit}>
                                <div className="row">
                                    {/* Supplier Code */}
                                    <div className="col-md-6">
                                        <div className="form-group">
                                            <label htmlFor="supplier_code">Supplier Code</label>
                                            <input
                                                type="text"
                                                id="supplier_code"
                                                name="supplier_code"
                                                className={`form-control ${errors.supplier_code ? 'error' : ''}`}
                                                value={formData.supplier_code}
                                                onChange={handleChange}
                                                placeholder="Auto-generated"
                                            />
                                            {errors.supplier_code && <span className="error-message">{errors.supplier_code}</span>}
                                        </div>
                                    </div>

                                    {/* Company Name */}
                                    <div className="col-md-6">
                                        <div className="form-group">
                                            <label htmlFor="company_name">Company Name *</label>
                                            <input
                                                type="text"
                                                id="company_name"
                                                name="company_name"
                                                className={`form-control ${errors.company_name ? 'error' : ''}`}
                                                value={formData.company_name}
                                                onChange={handleChange}
                                                placeholder="Enter company name"
                                            />
                                            {errors.company_name && <span className="error-message">{errors.company_name}</span>}
                                        </div>
                                    </div>
                                </div>

                                <div className="row">
                                    {/* TIN */}
                                    <div className="col-md-6">
                                        <div className="form-group">
                                            <label htmlFor="tin">TIN *</label>
                                            <input
                                                type="text"
                                                id="tin"
                                                name="tin"
                                                className={`form-control ${errors.tin ? 'error' : ''}`}
                                                value={formData.tin}
                                                onChange={handleChange}
                                                placeholder="Enter TIN"
                                            />
                                            {errors.tin && <span className="error-message">{errors.tin}</span>}
                                        </div>
                                    </div>

                                    {/* Tax Category */}
                                    <div className="col-md-6">
                                        <div className="form-group">
                                            <label htmlFor="tax_category">Tax Category *</label>
                                            <select
                                                id="tax_category"
                                                name="tax_category"
                                                className={`form-control ${errors.tax_category ? 'error' : ''}`}
                                                value={formData.tax_category}
                                                onChange={handleChange}
                                            >
                                                <option value="">Select tax category</option>
                                                <option value="standard">Standard</option>
                                                <option value="exempt">Tax Exempt</option>
                                                <option value="reduced">Reduced Rate</option>
                                                <option value="zero">Zero Rated</option>
                                            </select>
                                            {errors.tax_category && <span className="error-message">{errors.tax_category}</span>}
                                        </div>
                                    </div>
                                </div>

                                {/* Address */}
                                <div className="row">
                                    <div className="col-md-12">
                                        <div className="form-group">
                                            <label htmlFor="address">Address *</label>
                                            <textarea
                                                id="address"
                                                name="address"
                                                className={`form-control ${errors.address ? 'error' : ''}`}
                                                value={formData.address}
                                                onChange={handleChange}
                                                placeholder="Enter address"
                                                rows={2}
                                            />
                                            {errors.address && <span className="error-message">{errors.address}</span>}
                                        </div>
                                    </div>
                                </div>

                                {/* Contact Information Section */}
                                <div className="row">
                                    {/* Contact Person */}
                                    <div className="col-md-6">
                                        <div className="form-group">
                                            <label htmlFor="contact_person">Contact Person *</label>
                                            <input
                                                type="text"
                                                id="contact_person"
                                                name="contact_person"
                                                className={`form-control ${errors.contact_person ? 'error' : ''}`}
                                                value={formData.contact_person}
                                                onChange={handleChange}
                                                placeholder="Contact name"
                                            />
                                            {errors.contact_person && <span className="error-message">{errors.contact_person}</span>}
                                        </div>
                                    </div>

                                    {/* Email */}
                                    <div className="col-md-6">
                                        <div className="form-group">
                                            <label htmlFor="email">Email *</label>
                                            <input
                                                type="email"
                                                id="email"
                                                name="email"
                                                className={`form-control ${errors.email ? 'error' : ''}`}
                                                value={formData.email}
                                                onChange={handleChange}
                                                placeholder="Email address"
                                            />
                                            {errors.email && <span className="error-message">{errors.email}</span>}
                                        </div>
                                    </div>
                                </div>

                                <div className="row">
                                    {/* Phone Number */}
                                    <div className="col-md-6">
                                        <div className="form-group">
                                            <label htmlFor="phone_number">Phone *</label>
                                            <input
                                                type="tel"
                                                id="phone_number"
                                                name="phone_number"
                                                className={`form-control ${errors.phone_number ? 'error' : ''}`}
                                                value={formData.phone_number}
                                                onChange={handleChange}
                                                placeholder="Phone number"
                                            />
                                            {errors.phone_number && <span className="error-message">{errors.phone_number}</span>}
                                        </div>
                                    </div>

                                    {/* Fax Number */}
                                    <div className="col-md-6">
                                        <div className="form-group">
                                            <label htmlFor="fax_number">Fax</label>
                                            <input
                                                type="tel"
                                                id="fax_number"
                                                name="fax_number"
                                                className="form-control"
                                                value={formData.fax_number}
                                                onChange={handleChange}
                                                placeholder="Fax number"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Account Settings Section */}
                                <div className="row">
                                    {/* Account Group */}
                                    <div className="col-md-6">
                                        <div className="form-group">
                                            <label htmlFor="account_group">Account Group *</label>
                                            <select
                                                id="account_group"
                                                name="account_group"
                                                className={`form-control ${errors.account_group ? 'error' : ''}`}
                                                value={formData.account_group}
                                                onChange={handleChange}
                                            >
                                                <option value="regular">Regular Supplier</option>
                                                <option value="onetime">One-Time Supplier</option>
                                            </select>
                                            {errors.account_group && <span className="error-message">{errors.account_group}</span>}
                                        </div>
                                    </div>

                                    {/* Terms */}
                                    <div className="col-md-6">
                                        <div className="form-group">
                                            <label htmlFor="terms">Payment Terms *</label>
                                            <select
                                                id="terms"
                                                name="terms"
                                                className={`form-control ${errors.terms ? 'error' : ''}`}
                                                value={formData.terms}
                                                onChange={handleChange}
                                            >
                                                <option value="">Select terms</option>
                                                <option value="cod">Cash on Delivery</option>
                                                <option value="net15">Net 15</option>
                                                <option value="net30">Net 30</option>
                                                <option value="net60">Net 60</option>
                                                <option value="net90">Net 90</option>
                                                <option value="2/10net30">2/10 Net 30</option>
                                            </select>
                                            {errors.terms && <span className="error-message">{errors.terms}</span>}
                                        </div>
                                    </div>
                                </div>

                                {/* Status Settings Section */}
                                <div className="row">
                                    {/* Status */}
                                    <div className="col-md-6">
                                        <div className="form-group">
                                            <label htmlFor="status">Vendor Status *</label>
                                            <select
                                                id="status"
                                                name="status"
                                                className="form-control"
                                                value={formData.status}
                                                onChange={handleChange}
                                            >
                                                <option value="active">Active</option>
                                                <option value="block">Block</option>
                                                <option value="onhold">On-Hold</option>
                                            </select>
                                        </div>
                                    </div>

                                </div>
                            </form>

            <div className="form-actions mt-4">
                <button type="submit" className="btn btn-primary" disabled={isSubmitting} onClick={() => {
                    const form = document.querySelector('form') as HTMLFormElement
                    form?.dispatchEvent(new Event('submit', { bubbles: true }))
                }}>
                    {isSubmitting ? 'Creating...' : 'Create Vendor'}
                </button>
                {onCancel && (
                    <button type="button" className="btn btn-outline-primary" onClick={onCancel}>
                        Cancel
                    </button>
                )}
            </div>
        </div>
    )
}


export default AddVendorForm
