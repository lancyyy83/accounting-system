import { useState } from 'react'
import SuccessModal from '../../../../components/SuccessModal'
import { API_BASE_URL } from '../../../../config/api'

import type {
    AccountGroupType,
    VendorStatus,
    PaymentTermType,
} from './vendorTypes'
import {
    accountGroupOptions,
    vendorStatusOptions,
    paymentTermOptions,
} from './vendorTypes'

interface VendorFormData {
    company_name: string
    address: string
    tin: string
    contact_person: string
    phone_number: string
    fax_number: string
    email: string
    terms: PaymentTermType
    account_group: AccountGroupType
    status: VendorStatus
    // tax_category: string
    is_active: boolean
}

interface AddVendorFormProps {
    onSuccess?: () => void
    onCancel?: () => void
}

function AddVendorForm({ onSuccess, onCancel }: AddVendorFormProps) {
    const [formData, setFormData] = useState<VendorFormData>({
        company_name: '',
        address: '',
        tin: '',
        contact_person: '',
        phone_number: '',
        fax_number: '',
        email: '',
        terms: 'Net 30',
        account_group: 'Regular',
        status: 'Active',
        // tax_category: '',
        is_active: true,
    })

    const [errors, setErrors] = useState<Partial<Record<keyof VendorFormData, string>>>({})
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
        const newErrors: Partial<Record<keyof VendorFormData, string>> = {}

        if (!formData.company_name.trim()) newErrors.company_name = 'Company name is required'
        if (!formData.address.trim()) newErrors.address = 'Address is required'
        if (!formData.tin.trim()) newErrors.tin = 'TIN is required'
        if (!formData.contact_person.trim()) newErrors.contact_person = 'Contact person is required'
        if (!formData.phone_number.trim()) newErrors.phone_number = 'Phone number is required'
        if (!formData.email.trim()) newErrors.email = 'Email address is required'
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
            newErrors.email = 'Please enter a valid email address'
        if (!formData.terms) newErrors.terms = 'Terms is required'
        if (!formData.account_group) newErrors.account_group = 'Account group is required'
        // if (!formData.tax_category) newErrors.tax_category = 'Tax category is required'

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!validateForm()) return

        setIsSubmitting(true)

        try {
            // Map frontend form data to backend API expected format
            const vendorData = {
                company_name: formData.company_name,
                address: formData.address,
                tin: formData.tin,
                contact_person: formData.contact_person,
                phone: formData.phone_number, // map phone_number to phone
                fax: formData.fax_number, // map fax_number to fax
                email: formData.email,
                account_group: formData.account_group,
                status: formData.status,
                payment_term: formData.terms, // map terms to payment_term
                discount_percentage: 0, // default value
                sec_registration: null, // default value
                philgeps_id: null, // default value
                is_active: formData.is_active
            }

            const response = await fetch(`${API_BASE_URL}/vendors`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(vendorData),
            })

            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.error || errorData.details || 'Failed to create vendor')
            }

            const data = await response.json()
            console.log('Vendor created:', data)

            setShowSuccessModal(true)
            setFormData({
                company_name: '',
                address: '',
                tin: '',
                contact_person: '',
                phone_number: '',
                fax_number: '',
                email: '',
                terms: 'Net 30',
                account_group: 'Regular',
                status: 'Active',
                // tax_category: '',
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
                                    {/*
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
                                    */}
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
                                                {accountGroupOptions.map((opt) => (
                                                    <option key={opt} value={opt}>
                                                        {opt === 'Regular' ? 'Regular Supplier' : 'One-Time Supplier'}
                                                    </option>
                                                ))}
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
                                                {paymentTermOptions.map((opt) => (
                                                    <option key={opt} value={opt}>
                                                        {opt}
                                                    </option>
                                                ))}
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
                                                {vendorStatusOptions.map((opt) => (
                                                    <option key={opt} value={opt}>
                                                        {opt}
                                                    </option>
                                                ))}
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
