import React, { useState, useEffect } from 'react'
import logo from '../../../../assets/logo.png'

interface CompanyProfile {
    name: string
    website: string
    address: string
    phone: string
    email: string
    industry: string
}

function Content() {
    const themeGreen = '#6fab23'

    // --- 1. STATE INITIALIZATION ---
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

    // --- 2. DATA FETCHING ---
    useEffect(() => {
        const savedProfile = localStorage.getItem('company_profile')
        if (savedProfile) {
            const parsed = JSON.parse(savedProfile)
            setProfile(parsed)
            setProfileFormData(parsed)
        }
    }, [])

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
            </div>
        </div>
    )
}

export default Content
