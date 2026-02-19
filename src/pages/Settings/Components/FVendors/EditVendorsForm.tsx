import { useState, useEffect } from 'react'
import SuccessModal from '../../../../components/SuccessModal'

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
    supplier_code: string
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
    tax_category: string
    is_active: boolean
}

interface VendorFormData {
    supplier_code: string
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
    tax_category: string
    is_active: boolean
}


interface EditVendorFormProps {
    vendor: Vendor
    onSuccess?: () => void
    onCancel: () => void
}

function EditVendorsForm({ vendor, onSuccess, onCancel }: EditVendorFormProps) {
    const [formData, setFormData] = useState<VendorFormData>({
        supplier_code: vendor.supplier_code,
        company_name: vendor.company_name,
        address: vendor.address,
        tin: vendor.tin,
        contact_person: vendor.contact_person,
        phone_number: vendor.phone_number,
        fax_number: vendor.fax_number,
        email: vendor.email,
        terms: vendor.terms,
        account_group: vendor.account_group,
        status: vendor.status,
        tax_category: vendor.tax_category,
        is_active: vendor.is_active,
    })

    const [errors, setErrors] = useState<Partial<Record<keyof VendorFormData, string>>>({})
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [showSuccessModal, setShowSuccessModal] = useState(false)

    useEffect(() => {
        setFormData({
            supplier_code: vendor.supplier_code,
            company_name: vendor.company_name,
            address: vendor.address,
            tin: vendor.tin,
            contact_person: vendor.contact_person,
            phone_number: vendor.phone_number,
            fax_number: vendor.fax_number,
            email: vendor.email,
            terms: vendor.terms,
            account_group: vendor.account_group,
            status: vendor.status,
            tax_category: vendor.tax_category,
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
        if (!formData.phone_number.trim()) newErrors.phone_number = 'Phone number is required'
        if (!formData.email.trim()) newErrors.email = 'Email address is required'
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
            newErrors.email = 'Please enter a valid email address'
        if (!formData.terms) newErrors.terms = 'Terms is required'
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
            // TODO: send PUT request to update vendor
            // const response = await fetch(`/api/vendors/${vendor.vendor_id}`, {
            //     method: 'PUT',
            //     headers: { 'Content-Type': 'application/json' },
            //     body: JSON.stringify(formData),
            // })
            // const data = await response.json()

            // simulate success until API endpoint is ready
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

                    {/* Supplier Code (read-only) */}
                    <div className="col-md-6">
                        <div className="form-group">
                            <label htmlFor="supplier_code">Supplier Code</label>
                            <input
                                type="text"
                                id="supplier_code"
                                className="form-control"
                                value={formData.supplier_code}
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
                </div>

                <div className="row">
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
