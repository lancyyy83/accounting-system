import React, { useState, useEffect } from 'react'
import logo from '../../../../assets/logo.png'
import { parseRegionExcel } from '../../../../utils/excelParser'
import type { RegionOption } from '../../../../utils/excelParser'
import regionFile from '../../../../assets/List of Region - 20260219.xlsx'
import { API_BASE_URL } from '../../../../config/api'

interface CompanyProfile {
    name: string
    website: string
    address: string
    phone: string
    email: string
    industry: string
}

interface Branch {
    branch_id: string
    branch_name: string
    region: string
    status: number
    created_by: number
    first_name?: string
    last_name?: string
    created_at: string
}

function Content() {
    const themeGreen = '#6fab23'

    // --- 1. STATE INITIALIZATION ---
    const [regions, setRegions] = useState<RegionOption[]>([])
    const [profile, setProfile] = useState<CompanyProfile>({
        name: 'Massive Integrated Tech Solutions Inc.',
        website: 'https://www.massiveits.com/',
        address: 'Unit 1102, 11th Floor, Landsdale Tower, #86 Mother Ignacia St. corner Timog Ave., Brgy. Paligsahan, Quezon City, Philippines',
        phone: '(02) 448-6511 / 374-3841',
        email: 'info@massiveits.com',
        industry: 'IT Solutions & Managed Services',
    })

    const [profileMode, setProfileMode] = useState<'view' | 'edit'>('view')
    const [profileFormData, setProfileFormData] = useState<CompanyProfile>(profile)
    const [viewMode, setViewMode] = useState<'list' | 'add' | 'edit'>('list')
    const [branches, setBranches] = useState<Branch[]>([])
    const [editingBranchId, setEditingBranchId] = useState<string | null>(null)

    const [branchFormData, setBranchFormData] = useState({
        branch_name: '',
        region: '',
        status: 1, // 1: Active, 2: Pending, 3: Inactive
    })

    // --- 2. DATA FETCHING ---
    useEffect(() => {
        const loadInitialData = async () => {
            const data = await parseRegionExcel(regionFile)
            setRegions(data)
            fetchBranches()
        }
        loadInitialData()

        const savedProfile = localStorage.getItem('company_profile')
        if (savedProfile) {
            const parsed = JSON.parse(savedProfile)
            setProfile(parsed)
            setProfileFormData(parsed)
        }
    }, [])

    const fetchBranches = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/branches`)
            if (response.ok) {
                const data = await response.json()
                setBranches(data)
            }
        } catch (error) {
            console.error('Error fetching branches:', error)
        }
    }

    // --- 3. HANDLERS ---
    const handleProfileSave = (e?: React.FormEvent) => {
        if (e) e.preventDefault()
        setProfile(profileFormData)
        localStorage.setItem('company_profile', JSON.stringify(profileFormData))
        setProfileMode('view')
    }

    const handleProfileCancel = () => {
        setProfileFormData(profile)
        setProfileMode('view')
    }

    const handleBranchSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        // Get current user ID
        const userStr = localStorage.getItem('user')
        const currentUser = userStr ? JSON.parse(userStr) : null
        const currentUserId = currentUser?.user_id || 0

        // VALIDATION: Prevent duplicate branch names (case-insensitive)
        const isDuplicate = branches.some((b) => b.branch_name.toLowerCase().trim() === branchFormData.branch_name.toLowerCase().trim() && b.branch_id !== editingBranchId)

        if (isDuplicate) {
            alert(`Duplicate Branch: A branch named "${branchFormData.branch_name}" already exists in the directory.`)
            return
        }

        try {
            let response
            if (viewMode === 'edit' && editingBranchId) {
                response = await fetch(`${API_BASE_URL}/branches/${editingBranchId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(branchFormData),
                })
            } else {
                response = await fetch(`${API_BASE_URL}/branches`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        ...branchFormData,
                        created_by: currentUserId,
                    }),
                })
            }

            if (response.ok) {
                fetchBranches()
                setBranchFormData({ branch_name: '', region: '', status: 1 })
                setViewMode('list')
            } else {
                const errorData = await response.json()
                alert('Error: ' + errorData.error)
            }
        } catch (error) {
            console.error('Error saving branch:', error)
            alert('Failed to save branch. Please try again.')
        }
    }

    const handleDeleteBranch = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this branch?')) return

        try {
            const response = await fetch(`${API_BASE_URL}/branches/${id}`, {
                method: 'DELETE',
            })
            if (response.ok) {
                fetchBranches()
            } else {
                const errorData = await response.json()
                alert('Error: ' + errorData.error)
            }
        } catch (error) {
            console.error('Error deleting branch:', error)
        }
    }

    const getStatusClass = (status: number) => {
        switch (status) {
            case 1:
                return 'bg-success'
            case 3:
                return 'bg-danger'
            case 2:
                return 'bg-secondary'
            default:
                return 'bg-secondary'
        }
    }

    const getStatusLabel = (status: number) => {
        switch (status) {
            case 1:
                return 'Active'
            case 2:
                return 'Pending'
            case 3:
                return 'Inactive'
            default:
                return 'Unknown'
        }
    }

    return (
        <div className="settings-content-container">
            <div className="content-wrapper p-4">
                {/* COMPANY PROFILE */}
                <div className="settings-card shadow-main p-4 mb-4" style={{ borderRadius: '15px', backgroundColor: '#fff' }}>
                    <div className="d-flex align-items-center justify-content-between mb-4 border-bottom pb-3">
                        <div className="d-flex align-items-center">
                            <img src={logo} alt="Logo" className="me-3" style={{ height: '60px' }} />
                            <div>
                                <h3 className="mb-0 fw-bold">{profile.name}</h3>
                                <span className="text-muted small">Organization Profile</span>
                            </div>
                        </div>
                        <div className="d-flex gap-2">
                            {profileMode === 'edit' && (
                                <button className="btn btn-light btn-sm px-3" onClick={handleProfileCancel}>
                                    Cancel
                                </button>
                            )}
                            <button className="btn btn-sm px-3 text-white" style={{ backgroundColor: themeGreen }} onClick={() => (profileMode === 'view' ? setProfileMode('edit') : handleProfileSave())}>
                                {profileMode === 'view' ? 'Edit Profile' : 'Save Changes'}
                            </button>
                        </div>
                    </div>

                    {profileMode === 'view' ? (
                        <div className="row g-4">
                            <div className="col-md-4">
                                <label className="text-muted small d-block">Company Name</label>
                                <p className="fw-bold">{profile.name}</p>
                            </div>
                            <div className="col-md-4">
                                <label className="text-muted small d-block">Website</label>
                                <p className="fw-medium text-success">{profile.website}</p>
                            </div>
                            <div className="col-md-4">
                                <label className="text-muted small d-block">Email Address</label>
                                <p className="fw-medium">{profile.email}</p>
                            </div>
                            <div className="col-md-4">
                                <label className="text-muted small d-block">Industry</label>
                                <p className="fw-medium">{profile.industry}</p>
                            </div>
                            <div className="col-md-4">
                                <label className="text-muted small d-block">Contact Number</label>
                                <p className="fw-medium">{profile.phone}</p>
                            </div>
                            <div className="col-md-12">
                                <label className="text-muted small d-block">Registered Address</label>
                                <p className="fw-medium">{profile.address}</p>
                            </div>
                        </div>
                    ) : (
                        <div className="row g-3">
                            <div className="col-md-6">
                                <label className="fw-bold small">Company Name</label>
                                <input type="text" className="form-control" value={profileFormData.name} onChange={(e) => setProfileFormData({ ...profileFormData, name: e.target.value })} />
                            </div>
                            <div className="col-md-6">
                                <label className="fw-bold small">Website</label>
                                <input type="text" className="form-control" value={profileFormData.website} onChange={(e) => setProfileFormData({ ...profileFormData, website: e.target.value })} />
                            </div>
                            <div className="col-md-4">
                                <label className="fw-bold small">Email Address</label>
                                <input type="email" className="form-control" value={profileFormData.email} onChange={(e) => setProfileFormData({ ...profileFormData, email: e.target.value })} />
                            </div>
                            <div className="col-md-4">
                                <label className="fw-bold small">Industry</label>
                                <input type="text" className="form-control" value={profileFormData.industry} onChange={(e) => setProfileFormData({ ...profileFormData, industry: e.target.value })} />
                            </div>
                            <div className="col-md-4">
                                <label className="fw-bold small">Contact Number</label>
                                <input type="text" className="form-control" value={profileFormData.phone} onChange={(e) => setProfileFormData({ ...profileFormData, phone: e.target.value })} />
                            </div>
                            <div className="col-12">
                                <label className="fw-bold small">Address</label>
                                <input type="text" className="form-control" value={profileFormData.address} onChange={(e) => setProfileFormData({ ...profileFormData, address: e.target.value })} />
                            </div>
                        </div>
                    )}
                </div>

                {/* BRANCH MANAGEMENT */}
                <div className="settings-card shadow-main p-4" style={{ borderRadius: '15px', backgroundColor: '#fff' }}>
                    {viewMode === 'list' ? (
                        <>
                            <div className="d-flex justify-content-between align-items-center mb-4">
                                <h5 className="fw-bold mb-0">Branch Directory</h5>
                                <button
                                    className="btn btn-sm px-4 text-white"
                                    style={{ backgroundColor: themeGreen }}
                                    onClick={() => {
                                        setEditingBranchId(null)
                                        setBranchFormData({ branch_name: '', region: '', status: 1 })
                                        setViewMode('add')
                                    }}
                                >
                                    <i className="bi bi-plus-lg me-1"></i> Register New Branch
                                </button>
                            </div>

                            <div className="table-responsive border" style={{ borderRadius: '10px' }}>
                                <table className="table table-hover align-middle mb-0">
                                    <thead>
                                        <tr>
                                            <th className="ps-4 py-3" style={{ color: '#ffffff', backgroundColor: themeGreen }}>
                                                ID / Branch Name
                                            </th>
                                            <th className="py-3" style={{ color: '#ffffff', backgroundColor: themeGreen }}>
                                                Region (UACS)
                                            </th>
                                            <th className="py-3" style={{ color: '#ffffff', backgroundColor: themeGreen }}>
                                                Created By
                                            </th>
                                            <th className="py-3" style={{ color: '#ffffff', backgroundColor: themeGreen }}>
                                                Status
                                            </th>
                                            <th className="text-end pe-4 py-3" style={{ color: '#ffffff', backgroundColor: themeGreen }}>
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {branches.length > 0 ? (
                                            branches.map((b) => (
                                                <tr key={b.branch_id}>
                                                    <td className="ps-4">
                                                        <span style={{ color: themeGreen, fontWeight: 'bold' }} className="d-block">
                                                            {b.branch_name}
                                                        </span>
                                                        <small className="text-muted">{b.branch_id}</small>
                                                    </td>
                                                    <td>{b.region}</td>
                                                    <td>{b.first_name ? `${b.first_name} ${b.last_name}` : `User ID: ${b.created_by}`}</td>
                                                    <td>
                                                        <span className={`badge ${getStatusClass(b.status)}`} style={{ minWidth: '70px' }}>
                                                            {getStatusLabel(b.status)}
                                                        </span>
                                                    </td>
                                                    <td className="text-end pe-4">
                                                        <button
                                                            className="btn btn-sm btn-outline-primary border-0 me-1"
                                                            onClick={() => {
                                                                setEditingBranchId(b.branch_id)
                                                                setBranchFormData({
                                                                    branch_name: b.branch_name,
                                                                    region: b.region,
                                                                    status: b.status,
                                                                })
                                                                setViewMode('edit')
                                                            }}
                                                        >
                                                            <i className="bi bi-pencil"></i>
                                                        </button>
                                                        <button className="btn btn-sm btn-outline-danger border-0" onClick={() => handleDeleteBranch(b.branch_id)}>
                                                            <i className="bi bi-trash"></i>
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan={5} className="text-center py-5 text-muted">
                                                    No branches registered yet.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    ) : (
                        <div className="w-100" style={{ maxWidth: '800px', margin: '0 auto' }}>
                            <h4 className="fw-bold mb-4" style={{ color: themeGreen }}>
                                {viewMode === 'edit' ? 'Update Branch' : 'Register New Branch'}
                            </h4>
                            <form onSubmit={handleBranchSubmit} className="row g-4">
                                <div className="col-md-6">
                                    <label className="fw-bold small mb-1">Branch Name</label>
                                    <input type="text" className="form-control" value={branchFormData.branch_name} onChange={(e) => setBranchFormData({ ...branchFormData, branch_name: e.target.value })} required />
                                </div>
                                <div className="col-md-6">
                                    <label className="fw-bold small mb-1">Region</label>
                                    <select className="form-select" value={branchFormData.region} onChange={(e) => setBranchFormData({ ...branchFormData, region: e.target.value })} required>
                                        <option value="">Select Region...</option>
                                        {regions.map((reg, i) => (
                                            <option key={i} value={`${reg.name} (${reg.uacs})`}>
                                                {reg.name} ({reg.uacs})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="col-md-6">
                                    <label className="fw-bold small mb-1">Status</label>
                                    <select className="form-select" value={branchFormData.status} onChange={(e) => setBranchFormData({ ...branchFormData, status: Number(e.target.value) })}>
                                        <option value={1}>Active</option>
                                        <option value={2}>Pending</option>
                                        <option value={3}>Inactive</option>
                                    </select>
                                </div>
                                <div className="col-12 pt-3 border-top mt-4 d-flex gap-2">
                                    <button type="submit" className="btn text-white px-5" style={{ backgroundColor: themeGreen }}>
                                        Save Branch
                                    </button>
                                    <button type="button" className="btn btn-light" onClick={() => setViewMode('list')}>
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default Content
