import { useState, useEffect } from 'react'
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

interface Vendor {
    vendor_id: number
    vendor_code: number
    company_name: string
    address: string
    tin: string
    contact_person: string
    phone: string
    fax: string
    email: string
    payment_term: PaymentTermType
    account_group: AccountGroupType
    status: VendorStatus
    // tax_category: string
    is_active: boolean
}

interface VendorFormData {
    vendor_code: number
    company_name: string
    address: string
    tin: string
    contact_person: string
    phone: string
    fax: string
    email: string
    payment_term: PaymentTermType
    account_group: AccountGroupType
    status: VendorStatus
    // tax_category: string
    is_active: boolean
}


interface EditVendorFormProps {
    vendor: Vendor
    onSuccess?: () => void
    onCancel: () => void
}

function EditVendorsForm({ vendor, onSuccess, onCancel }: EditVendorFormProps) {
    const [formData, setFormData] = useState<VendorFormData>({
        vendor_code: vendor.vendor_code,
        company_name: vendor.company_name,
        address: vendor.address,
        tin: vendor.tin,
        contact_person: vendor.contact_person,
        phone: vendor.phone,
        fax: vendor.fax,
        email: vendor.email,
        payment_term: vendor.payment_term,
        account_group: vendor.account_group,
        status: vendor.status,
        // tax_category: vendor.tax_category,
        is_active: vendor.is_active,
    })

    const [errors, setErrors] = useState<Partial<Record<keyof VendorFormData, string>>>({})
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [showSuccessModal, setShowSuccessModal] = useState(false)

    useEffect(() => {
        setFormData({
            vendor_code: vendor.vendor_code,
            company_name: vendor.company_name,
            address: vendor.address,
            tin: vendor.tin,
            contact_person: vendor.contact_person,
            phone: vendor.phone,
            fax: vendor.fax,
            email: vendor.email,
            payment_term: vendor.payment_term,
            account_group: vendor.account_group,
            status: vendor.status,
            // tax_category: vendor.tax_category,
            is_active: vendor.is_active,
        })
    }, [vendor])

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
        if (!formData.phone.trim()) newErrors.phone = 'Phone number is required'
        if (!formData.email.trim()) newErrors.email = 'Email address is required'
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
            newErrors.email = 'Please enter a valid email address'
        if (!formData.payment_term) newErrors.payment_term = 'Terms is required'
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
                phone: formData.phone,
                fax: formData.fax,
                email: formData.email,
                account_group: formData.account_group,
                status: formData.status,
                payment_term: formData.payment_term,
                discount_percentage: 0, // default value
                sec_registration: null, // default value
                philgeps_id: null, // default value
                is_active: formData.is_active
            }

            const response = await fetch(`${API_BASE_URL}/vendors/${vendor.vendor_id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(vendorData),
            })

            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.error || errorData.details || 'Failed to update vendor')
            }

            const data = await response.json()
            console.log('Vendor updated:', data)

            setShowSuccessModal(true)
        } catch (error) {
            console.error('Error updating vendor:', error)
            alert(error instanceof Error ? error.message : 'Failed to update vendor')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="settings-card p-4">
            <h4 className="text bold mb-4">Edit Vendor/Supplier</h4>

            <SuccessModal
                isOpen={showSuccessModal}
                onClose={() => {
                    setShowSuccessModal(false)
                    if (onSuccess) onSuccess()
                }}
                title="Success!"
                message="Vendor has been updated successfully."
            />

            <form onSubmit={handleSubmit}>
                <div className="row">
                    {/* Vendor ID (read-only) */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="vendor_id">Vendor ID</label>
                            <input type="text" id="vendor_id" className="form-control" value={vendor.vendor_id} disabled />
                        </div>
                    </div>

                    {/* Vendor Code (read-only) */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="vendor_code">Vendor Code</label>
                            <input
                                type="text"
                                id="vendor_code"
                                className="form-control"
                                value={formData.vendor_code}
                                disabled
                            />
                        </div>
                    </div>
                </div>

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

                    {/* TIN Read Only */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="tin">TIN *</label>
                            <input
                                type="text"
                                id="tin"
                                name="tin"
                                className={`form-control ${errors.tin ? 'error' : ''}`}
                                value={formData.tin} disabled 
                                onChange={handleChange}
                                placeholder="Enter TIN"
                            />
                            {errors.tin && <span className="error-message">{errors.tin}</span>}
                        </div>
                    </div>
                </div>

                {/* remaining fields same as AddVendorForm but using formData and errors */}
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

                <div className="row">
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
                </div>

                <div className="row">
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

                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="phone">Phone *</label>
                            <input
                                type="tel"
                                id="phone"
                                name="phone"
                                className={`form-control ${errors.phone ? 'error' : ''}`}
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="Phone number"
                            />
                            {errors.phone && <span className="error-message">{errors.phone}</span>}
                        </div>
                    </div>
                </div>

                <div className="row">
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="fax">Fax</label>
                            <input
                                type="tel"
                                id="fax"
                                name="fax"
                                className="form-control"
                                value={formData.fax}
                                onChange={handleChange}
                                placeholder="Fax number"
                            />
                        </div>
                    </div>
                </div>

                <div className="row">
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

                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="payment_term">Payment Terms *</label>
                            <select
                                id="payment_term"
                                name="payment_term"
                                className={`form-control ${errors.payment_term ? 'error' : ''}`}
                                value={formData.payment_term}
                                onChange={handleChange}
                            >
                                <option value="">Select terms</option>
                                {paymentTermOptions.map((opt) => (
                                    <option key={opt} value={opt}>
                                        {opt}
                                    </option>
                                ))}
                            </select>
                            {errors.payment_term && <span className="error-message">{errors.payment_term}</span>}
                        </div>
                    </div>
                </div>

                <div className="row">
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

                    {/* Active Toggle */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="is_active">Active</label>
                            <div className="form-check form-switch">
                                <input
                                    type="checkbox"
                                    id="is_active"
                                    name="is_active"
                                    className="form-check-input"
                                    checked={formData.is_active}
                                    onChange={handleChange}
                                />
                                <label className="form-check-label" htmlFor="is_active">
                                    {formData.is_active ? 'Active' : 'Inactive'}
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="form-actions mt-4">
                    <button type="submit" className="btn btn-primary me-3" disabled={isSubmitting}>
                        {isSubmitting ? 'Updating...' : 'Update Vendor'}
                    </button>
                    <button type="button" className="btn btn-outline-primary" onClick={onCancel}>
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    )
}

export default EditVendorsForm
