import { useState, useEffect, useCallback } from 'react'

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
    terms: string
    account_group: string
    status: string
    tax_category: string
    is_active: boolean
    created_at: string
}

interface VendorsListProps {
    onEdit: (vendor: Vendor) => void
    onRefresh?: boolean
}

const dummyVendors: Vendor[] = [
    {
        vendor_id: 1,
        supplier_code: 'SUP001',
        company_name: 'ABC Supplies Inc.',
        address: '123 Business Street, Commerce City',
        tin: '123-456-789-012',
        contact_person: 'John Smith',
        phone_number: '555-0101',
        fax_number: '555-0102',
        email: 'contact@abcsupplies.com',
        terms: 'net30',
        account_group: 'regular',
        status: 'active',
        tax_category: 'standard',
        is_active: true,
        created_at: '2024-01-15',
    },
    {
        vendor_id: 2,
        supplier_code: 'SUP002',
        company_name: 'Global Trade Ltd.',
        address: '456 Trade Avenue, Market Town',
        tin: '234-567-890-123',
        contact_person: 'Maria Garcia',
        phone_number: '555-0201',
        fax_number: '555-0202',
        email: 'sales@globaltrade.com',
        terms: 'net60',
        account_group: 'regular',
        status: 'active',
        tax_category: 'standard',
        is_active: true,
        created_at: '2024-02-10',
    },
    {
        vendor_id: 3,
        supplier_code: 'SUP003',
        company_name: 'Premium Materials Co.',
        address: '789 Industrial Road, Tech Park',
        tin: '345-678-901-234',
        contact_person: 'Robert Chen',
        phone_number: '555-0301',
        fax_number: '555-0302',
        email: 'info@premiummat.com',
        terms: 'cod',
        account_group: 'onetime',
        status: 'onhold',
        tax_category: 'reduced',
        is_active: false,
        created_at: '2024-01-20',
    },
    {
        vendor_id: 4,
        supplier_code: 'SUP004',
        company_name: 'Express Logistics',
        address: '321 Logistics Way, Shipping Hub',
        tin: '456-789-012-345',
        contact_person: 'Sarah Johnson',
        phone_number: '555-0401',
        fax_number: '555-0402',
        email: 'orders@expresslog.com',
        terms: 'net15',
        account_group: 'regular',
        status: 'block',
        tax_category: 'standard',
        is_active: false,
        created_at: '2023-12-05',
    },
]

function VendorsList({ onEdit, onRefresh }: VendorsListProps) {
    const [vendors, setVendors] = useState<Vendor[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const fetchVendors = useCallback(async () => {
        try {
            setLoading(true)
            // Simulate API delay
            await new Promise((resolve) => setTimeout(resolve, 500))
            setVendors(dummyVendors)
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
        return group === 'regular' ? 'Regular Supplier' : 'One-Time Supplier'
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
