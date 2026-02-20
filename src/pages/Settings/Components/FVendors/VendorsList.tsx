import { useState, useEffect, useCallback } from 'react'
import { API_BASE_URL } from '../../../../config/api'

import type {
    AccountGroupType,
    VendorStatus,
    PaymentTermType,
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
    const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'inactive'>('all')
    const [statusFilter, setStatusFilter] = useState<'all' | 'Active' | 'On-Hold' | 'Blocked'>('all')

    const fetchVendors = useCallback(async () => {
        try {
            setLoading(true)
             //TODO: replace with real API call
             const response = await fetch(`${API_BASE_URL}/vendors`)
             if (!response.ok) throw new Error('Failed to fetch vendors')
             const data = await response.json()
             setVendors(data)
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
        // Map actual vendor status values to Bootstrap color classes
        const statusMap: Record<string, string> = {
            Active: 'bg-success',
            Blocked: 'bg-danger',
            'On-Hold': 'bg-warning',
        }
        const badgeClass = statusMap[status] || 'bg-secondary'
        return <span className={`badge ${badgeClass}`}>{status}</span>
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
                <div className="d-flex align-items-center gap-3">
                    <div className="d-flex align-items-center">
                        <label htmlFor="activeFilter" className="form-label me-2 mb-0">Account:</label>
                        <select
                            id="activeFilter"
                            className="form-select form-select-sm"
                            value={activeFilter}
                            onChange={(e) => setActiveFilter(e.target.value as 'all' | 'active' | 'inactive')}
                            style={{ width: '120px' }}
                        >
                            <option value="all">All</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>
                    <div className="d-flex align-items-center">
                        <label htmlFor="statusFilter" className="form-label me-2 mb-0">Status:</label>
                        <select
                            id="statusFilter"
                            className="form-select form-select-sm"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'Active' | 'On-Hold' | 'Blocked')}
                            style={{ width: '120px' }}
                        >
                            <option value="all">All</option>
                            <option value="Active">Active</option>
                            <option value="On-Hold">On-Hold</option>
                            <option value="Blocked">Blocked</option>
                        </select>
                    </div>
                    <button className="btn btn-outline-primary btn-sm" onClick={fetchVendors}>
                        <i className="bi bi-arrow-clockwise"></i> Refresh
                    </button>
                </div>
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
                                <th>Account</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {vendors
                                .filter((vendor) => {
                                    // Filter by active/inactive status
                                    const activeMatch = activeFilter === 'all' ||
                                        (activeFilter === 'active' && vendor.is_active) ||
                                        (activeFilter === 'inactive' && !vendor.is_active)

                                    // Filter by vendor status
                                    const statusMatch = statusFilter === 'all' || vendor.status === statusFilter

                                    return activeMatch && statusMatch
                                })
                                .map((vendor) => (
                                <tr key={vendor.vendor_id}>
                                    <td>{vendor.vendor_code}</td>
                                    <td>{vendor.company_name}</td>
                                    <td>{vendor.contact_person}</td>
                                    <td>{vendor.email}</td>
                                    <td>{getAccountGroupText(vendor.account_group)}</td>
                                    <td>{getStatusBadge(vendor.status)}</td>
                                    <td>
                                        <span className={`badge ${vendor.is_active ? 'bg-success' : 'bg-secondary'}`}>
                                            {vendor.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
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
