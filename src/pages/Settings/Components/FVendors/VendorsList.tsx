import { useState, useEffect, useCallback } from 'react'

import type {
    AccountGroupType,
    VendorStatus,
    PaymentTermType,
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
    created_at: string
}

interface VendorsListProps {
    onEdit: (vendor: Vendor) => void
    onRefresh?: boolean
}


function VendorsList({ onEdit, onRefresh }: VendorsListProps) {
    const [vendors, setVendors] = useState<Vendor[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const fetchVendors = useCallback(async () => {
        try {
            setLoading(true)
            // TODO: replace with real API call
            // const response = await fetch('/api/vendors')
            // const data: Vendor[] = await response.json()
            // setVendors(data)
            setVendors([]) // placeholder until API implementation
            setError('')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load vendors')
            console.error('Error fetching vendors:', err)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchVendors()
    }, [onRefresh, fetchVendors])

    const getStatusBadge = (status: string) => {
        const statusMap: Record<string, string> = {
            active: 'success',
            block: 'danger',
            onhold: 'warning',
        }
        const badgeClass = statusMap[status] || 'secondary'
        const statusText = status.charAt(0).toUpperCase() + status.slice(1)
        return <span className={`badge badge-${badgeClass}`}>{statusText}</span>
    }

    const getAccountGroupText = (group: string) => {
        return group === 'Regular' ? 'Regular Supplier' : 'One-Time Supplier'
    }

    if (loading) {
        return (
            <div className="settings-card p-4">
                <div className="text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="settings-card p-4">
                <div className="alert alert-danger">{error}</div>
            </div>
        )
    }

    return (
        <div className="settings-card p-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="text bold mb-0">Vendors List</h4>
                <button className="btn btn-outline-primary btn-sm" onClick={fetchVendors}>
                    <i className="bi bi-arrow-clockwise"></i> Refresh
                </button>
            </div>

            {vendors.length === 0 ? (
                <div className="text-center py-5 text-muted">
                    <p>No vendors found</p>
                </div>
            ) : (
                <div className="table-responsive">
                    <table className="table table-hover">
                        <thead>
                            <tr>
                                <th>Supplier Code</th>
                                <th>Company Name</th>
                                <th>Contact Person</th>
                                <th>Email</th>
                                <th>Account Group</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {vendors.map((vendor) => (
                                <tr key={vendor.vendor_id}>
                                    <td>{vendor.supplier_code}</td>
                                    <td>{vendor.company_name}</td>
                                    <td>{vendor.contact_person}</td>
                                    <td>{vendor.email}</td>
                                    <td>{getAccountGroupText(vendor.account_group)}</td>
                                    <td>{getStatusBadge(vendor.status)}</td>
                                    <td>
                                        <button className="btn btn-sm btn-outline-primary" onClick={() => onEdit(vendor)}>
                                            <i className="bi bi-pencil"></i> Edit
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}

export default VendorsList
