import { useState } from 'react'
import AddVendorForm from './AddVendorsForm'
import VendorsList from './VendorsList'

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

type ViewMode = 'list' | 'add' | 'edit'

function Content() {
    // PLEASE DON'T REMOVE THE FIRST TWO PARENT CONTAINERS. THEY ARE NEEDED FOR THE SCROLLING AND PADDING TO WORK PROPERLY. THANK YOU!

    const [viewMode, setViewMode] = useState<ViewMode>('list')
    // const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null)
    const [refreshList, setRefreshList] = useState(false)

    const handleAddVendor = () => {
        setViewMode('add')
    }

    const handleEditVendor = (_vendor?: Vendor) => {
        // setSelectedVendor(_vendor)
        setViewMode('edit')
    }

    const handleSuccess = () => {
        setViewMode('list')
        setRefreshList(!refreshList)
    }

    const handleCancel = () => {
        setViewMode('list')
        // setSelectedVendor(null)
    }

    return (
        <div className="settings-content-container p-4 bg-white">
            {viewMode === 'list' && (
                <>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h3 className="text bold mb-0">Vendor Management</h3>
                        <button className="btn btn-primary" onClick={handleAddVendor}>
                            <i className="bi bi-plus-circle"></i> Add New Vendor
                        </button>
                    </div>
                    <VendorsList onEdit={handleEditVendor} onRefresh={refreshList} />
                </>
            )}

            {viewMode === 'add' && <AddVendorForm onSuccess={handleSuccess} onCancel={handleCancel} />}
        </div>
    )
}

export default Content
