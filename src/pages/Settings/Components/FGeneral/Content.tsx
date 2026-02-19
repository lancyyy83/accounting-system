import React, { useState, useEffect } from 'react';
import logo from '../../../../assets/logo.png';

interface CompanyProfile {
    name: string;
    website: string;
    address: string;
    phone: string;
    email: string;
    industry: string;
}

interface Branch {
    id: string;
    branch_name: string;
    branch_region: string;
    departments: string[];
    created_by: string;
    status: 'Active' | 'Pending' | 'Inactive';
    created_at: string;
}

const PHILIPPINE_REGIONS = [
    { name: "Region I - Ilocos", uacs: "01" },
    { name: "Region II - Cagayan Valley", uacs: "02" },
    { name: "Region III - Central Luzon", uacs: "03" },
    { name: "Region IVA - CALABARZON", uacs: "04" },
    { name: "Region V - Bicol", uacs: "05" },
    { name: "Region VI - Western Visayas", uacs: "06" },
    { name: "Region VII - Central Visayas", uacs: "07" },
    { name: "Region VIII - Eastern Visayas", uacs: "08" },
    { name: "Region IX - Zamboanga Peninsula", uacs: "09" },
    { name: "Region X - Northern Mindanao", uacs: "10" },
    { name: "Region XI - Davao", uacs: "11" },
    { name: "Region XII - SOCCSKSARGEN", uacs: "12" },
    { name: "National Capital Region (NCR)", uacs: "13" },
    { name: "Cordillera Administrative Region (CAR)", uacs: "14" },
    { name: "Region XIII - CARAGA", uacs: "16" },
    { name: "Region IVB - MIMAROPA", uacs: "17" },
    { name: "Negros Island Region (NIR)", uacs: "18" },
    { name: "Bangsamoro Autonomous Region In Muslim Mindanao (BARMM)", uacs: "19" }
];

function Content() {
    const themeGreen = '#6fab23';
    
    // --- 1. STATE INITIALIZATION ---
    const [profile, setProfile] = useState<CompanyProfile>({
        name: "Massive Integrated Tech Solutions Inc.",
        website: "https://www.massiveits.com/",
        address: "Unit 1102, 11th Floor, Landsdale Tower, #86 Mother Ignacia St. corner Timog Ave., Brgy. Paligsahan, Quezon City, Philippines",
        phone: "(02) 448-6511 / 374-3841",
        email: "info@massiveits.com",
        industry: "IT Solutions & Managed Services"
    });

    const [profileMode, setProfileMode] = useState<'view' | 'edit'>('view');
    const [profileFormData, setProfileFormData] = useState<CompanyProfile>(profile);
    const [viewMode, setViewMode] = useState<'list' | 'add' | 'edit'>('list');
    const [branches, setBranches] = useState<Branch[]>([]);
    const [editingBranchId, setEditingBranchId] = useState<string | null>(null);

    const [branchFormData, setBranchFormData] = useState({
        branch_name: '', branch_region: '', created_by: '', status: 'Active' as 'Active' | 'Pending' | 'Inactive',
    });

    // --- 2. PERSISTENCE ---
    useEffect(() => {
        const savedBranches = localStorage.getItem('branches');
        if (savedBranches) setBranches(JSON.parse(savedBranches));
        const savedProfile = localStorage.getItem('company_profile');
        if (savedProfile) {
            const parsed = JSON.parse(savedProfile);
            setProfile(parsed);
            setProfileFormData(parsed);
        }
    }, []);

    const saveBranchesToStorage = (updatedList: Branch[]) => {
        setBranches(updatedList);
        localStorage.setItem('branches', JSON.stringify(updatedList));
    };

    // --- 3. HANDLERS ---
    const handleProfileSave = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        setProfile(profileFormData);
        localStorage.setItem('company_profile', JSON.stringify(profileFormData));
        setProfileMode('view');
    };

    const handleProfileCancel = () => {
        setProfileFormData(profile);
        setProfileMode('view');
    };

    const handleBranchSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // VALIDATION: Prevent duplicate branch names (case-insensitive)
        const isDuplicate = branches.some(b => 
            b.branch_name.toLowerCase().trim() === branchFormData.branch_name.toLowerCase().trim() && 
            b.id !== editingBranchId
        );

        if (isDuplicate) {
            alert(`Duplicate Branch: A branch named "${branchFormData.branch_name}" already exists in the directory.`);
            return;
        }

        let updatedBranches;
        if (viewMode === 'edit' && editingBranchId) {
            updatedBranches = branches.map(b => b.id === editingBranchId ? { ...b, ...branchFormData } : b);
        } else {
            const lastIdNum = branches.reduce((max, b) => {
                const num = parseInt(b.id.split('-')[1]);
                return !isNaN(num) && num > max ? num : max;
            }, 0);
            const newBranch: Branch = {
                id: `BR-${(lastIdNum + 1).toString().padStart(3, '0')}`,
                ...branchFormData,
                departments: [],
                created_at: new Date().toISOString()
            };
            updatedBranches = [...branches, newBranch];
        }
        saveBranchesToStorage(updatedBranches);
        setBranchFormData({ branch_name: '', branch_region: '', created_by: '', status: 'Active' });
        setViewMode('list');
    };

    const getStatusClass = (status: string) => {
        switch (status) {
            case 'Active': return 'bg-success';
            case 'Inactive': return 'bg-danger';
            case 'Pending': return 'bg-secondary';
            default: return 'bg-secondary';
        }
    };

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
                            <button className="btn btn-sm px-3 text-white" 
                                    style={{ backgroundColor: themeGreen }}
                                    onClick={() => profileMode === 'view' ? setProfileMode('edit') : handleProfileSave()}>
                                {profileMode === 'view' ? 'Edit Profile' : 'Save Changes'}
                            </button>
                        </div>
                    </div>

                    {profileMode === 'view' ? (
                        <div className="row g-4">
                            <div className="col-md-4"><label className="text-muted small d-block">Company Name</label><p className="fw-bold">{profile.name}</p></div>
                            <div className="col-md-4"><label className="text-muted small d-block">Website</label><p className="fw-medium text-success">{profile.website}</p></div>
                            <div className="col-md-4"><label className="text-muted small d-block">Email Address</label><p className="fw-medium">{profile.email}</p></div>
                            <div className="col-md-4"><label className="text-muted small d-block">Industry</label><p className="fw-medium">{profile.industry}</p></div>
                            <div className="col-md-4"><label className="text-muted small d-block">Contact Number</label><p className="fw-medium">{profile.phone}</p></div>
                            <div className="col-md-12"><label className="text-muted small d-block">Registered Address</label><p className="fw-medium">{profile.address}</p></div>
                        </div>
                    ) : (
                        <div className="row g-3">
                            <div className="col-md-6"><label className="fw-bold small">Company Name</label><input type="text" className="form-control" value={profileFormData.name} onChange={e => setProfileFormData({...profileFormData, name: e.target.value})} /></div>
                            <div className="col-md-6"><label className="fw-bold small">Website</label><input type="text" className="form-control" value={profileFormData.website} onChange={e => setProfileFormData({...profileFormData, website: e.target.value})} /></div>
                            <div className="col-md-4"><label className="fw-bold small">Email Address</label><input type="email" className="form-control" value={profileFormData.email} onChange={e => setProfileFormData({...profileFormData, email: e.target.value})} /></div>
                            <div className="col-md-4"><label className="fw-bold small">Industry</label><input type="text" className="form-control" value={profileFormData.industry} onChange={e => setProfileFormData({...profileFormData, industry: e.target.value})} /></div>
                            <div className="col-md-4"><label className="fw-bold small">Contact Number</label><input type="text" className="form-control" value={profileFormData.phone} onChange={e => setProfileFormData({...profileFormData, phone: e.target.value})} /></div>
                            <div className="col-12"><label className="fw-bold small">Address</label><input type="text" className="form-control" value={profileFormData.address} onChange={e => setProfileFormData({...profileFormData, address: e.target.value})} /></div>
                        </div>
                    )}
                </div>

                {/* BRANCH MANAGEMENT */}
                <div className="settings-card shadow-main p-4" style={{ borderRadius: '15px', backgroundColor: '#fff' }}>
                    {viewMode === 'list' ? (
                        <>
                            <div className="d-flex justify-content-between align-items-center mb-4">
                                <h5 className="fw-bold mb-0">Branch Directory</h5>
                                <button className="btn btn-sm px-4 text-white" style={{ backgroundColor: themeGreen }} onClick={() => { setEditingBranchId(null); setBranchFormData({ branch_name: '', branch_region: '', created_by: '', status: 'Active' }); setViewMode('add'); }}>
                                    <i className="bi bi-plus-lg me-1"></i> Register New Branch
                                </button>
                            </div>
                            
                            <div className="table-responsive border" style={{ borderRadius: '10px' }}>
                                <table className="table table-hover align-middle mb-0">
                                    <thead>
                                        <tr>
                                            <th className="ps-4 py-3" style={{ color: '#ffffff', backgroundColor: themeGreen }}>ID / Branch Name</th>
                                            <th className="py-3" style={{ color: '#ffffff', backgroundColor: themeGreen }}>Region (UACS)</th>
                                            <th className="py-3" style={{ color: '#ffffff', backgroundColor: themeGreen }}>Created By</th>
                                            <th className="py-3" style={{ color: '#ffffff', backgroundColor: themeGreen }}>Status</th>
                                            <th className="text-end pe-4 py-3" style={{ color: '#ffffff', backgroundColor: themeGreen }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {branches.length > 0 ? branches.map(b => (
                                            <tr key={b.id}>
                                                <td className="ps-4">
                                                    <span style={{ color: themeGreen, fontWeight: 'bold' }} className="d-block">{b.branch_name}</span>
                                                    <small className="text-muted">{b.id}</small>
                                                </td>
                                                <td>{b.branch_region}</td>
                                                <td>{b.created_by}</td>
                                                <td>
                                                    <span className={`badge ${getStatusClass(b.status)}`} style={{ minWidth: '70px' }}>
                                                        {b.status}
                                                    </span>
                                                </td>
                                                <td className="text-end pe-4">
                                                    <button className="btn btn-sm btn-outline-primary border-0 me-1" onClick={() => { setEditingBranchId(b.id); setBranchFormData({...b}); setViewMode('edit'); }}><i className="bi bi-pencil"></i></button>
                                                    <button className="btn btn-sm btn-outline-danger border-0" onClick={() => { if(window.confirm('Delete this branch?')) saveBranchesToStorage(branches.filter(x => x.id !== b.id)) }}><i className="bi bi-trash"></i></button>
                                                </td>
                                            </tr>
                                        )) : (
                                            <tr><td colSpan={5} className="text-center py-5 text-muted">No branches registered yet.</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    ) : (
                        <div className="w-100" style={{ maxWidth: '800px', margin: '0 auto' }}>
                            <h4 className="fw-bold mb-4" style={{ color: themeGreen }}>{viewMode === 'edit' ? 'Update Branch' : 'Register New Branch'}</h4>
                            <form onSubmit={handleBranchSubmit} className="row g-4">
                                <div className="col-md-6"><label className="fw-bold small mb-1">Branch Name</label><input type="text" className="form-control" value={branchFormData.branch_name} onChange={e => setBranchFormData({...branchFormData, branch_name: e.target.value})} required /></div>
                                <div className="col-md-6">
                                    <label className="fw-bold small mb-1">Region</label>
                                    <select className="form-select" value={branchFormData.branch_region} onChange={e => setBranchFormData({...branchFormData, branch_region: e.target.value})} required>
                                        <option value="">Select Region...</option>
                                        {PHILIPPINE_REGIONS.map((reg, i) => <option key={i} value={`${reg.name} (${reg.uacs})`}>{reg.name} ({reg.uacs})</option>)}
                                    </select>
                                </div>
                                <div className="col-md-6"><label className="fw-bold small mb-1">Created By</label><input type="text" className="form-control" value={branchFormData.created_by} onChange={e => setBranchFormData({...branchFormData, created_by: e.target.value})} required /></div>
                                <div className="col-md-6">
                                    <label className="fw-bold small mb-1">Status</label>
                                    <select className="form-select" value={branchFormData.status} onChange={e => setBranchFormData({...branchFormData, status: e.target.value as any})}>
                                        <option value="Active">Active</option><option value="Pending">Pending</option><option value="Inactive">Inactive</option>
                                    </select>
                                </div>
                                <div className="col-12 pt-3 border-top mt-4 d-flex gap-2">
                                    <button type="submit" className="btn text-white px-5" style={{ backgroundColor: themeGreen }}>Save Branch</button>
                                    <button type="button" className="btn btn-light" onClick={() => setViewMode('list')}>Cancel</button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Content;