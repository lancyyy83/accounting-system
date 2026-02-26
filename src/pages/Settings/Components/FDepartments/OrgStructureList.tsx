import { useState, useEffect, useMemo } from 'react'
import { API_BASE_URL } from '../../../../config/api'
import OrgMemberModal from './OrgMemberModal'

interface OrgMemberHierarchy {
    member_id: number
    user_id?: number | null
    branch_id?: string | null
    full_name: string
    position_title: string
    reports_to_member_id: number | null
    signatory_type?: 'section_a' | 'section_b' | 'section_c' | null
    status?: number
    level?: number
}

interface TreeNodeData extends OrgMemberHierarchy {
    children: TreeNodeData[]
}

const TreeNode = ({ node, onViewActions }: { node: TreeNodeData; onViewActions: (node: TreeNodeData) => void }) => {
    return (
        <li>
            {node.member_id !== -1 && (
                <div className={`node-card level-${node.level && node.level <= 4 ? node.level : 4}`}>
                    <div className="node-content">
                        <div className="avatar-placeholder">{node.full_name.charAt(0)}</div>
                        <span className="member-name">{node.full_name}</span>
                        <span className="position-title">{node.position_title}</span>
                    </div>

                    <div className="node-actions-overlay">
                        <button className="btn btn-sm btn-icon" title="View Actions" onClick={() => onViewActions(node)}>
                            <i className="bi bi-pencil"></i>
                        </button>
                    </div>
                </div>
            )}

            {node.children.length > 0 && (
                <ul>
                    {node.children.map((child) => (
                        <TreeNode key={child.member_id} node={child} onViewActions={onViewActions} />
                    ))}
                </ul>
            )}
        </li>
    )
}

function OrgStructureList() {
    const [members, setMembers] = useState<OrgMemberHierarchy[]>([])
    const [branches, setBranches] = useState<any[]>([])
    const [selectedRegion, setSelectedRegion] = useState<string>('')
    const [selectedBranch, setSelectedBranch] = useState<string>('')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart')
    const [activeTab, setActiveTab] = useState<'active' | 'inactive'>('active')

    const regions = useMemo(() => {
        const uniqueRegions = Array.from(new Set(branches.map((b) => b.region).filter(Boolean)))
        return uniqueRegions.sort()
    }, [branches])

    const filteredBranches = useMemo(() => {
        if (!selectedRegion) return branches
        return branches.filter((b) => b.region === selectedRegion)
    }, [branches, selectedRegion])

    const [showModal, setShowModal] = useState(false)
    const [editData, setEditData] = useState<OrgMemberHierarchy | null>(null)

    useEffect(() => {
        fetchHierarchy()
        fetchBranches()
    }, [])

    const fetchBranches = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/branches`)
            const data = await response.json()
            setBranches(Array.isArray(data) ? data : [])
        } catch (err) {
            console.error('Error fetching branches:', err)
        }
    }

    const fetchHierarchy = async () => {
        try {
            setLoading(true)
            const response = await fetch(`${API_BASE_URL}/org-structure/hierarchy`)
            if (!response.ok) throw new Error('Failed to fetch organization hierarchy')
            const data = await response.json()
            setMembers(data)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unknown error')
        } finally {
            setLoading(false)
        }
    }

    const handleSaveMember = async (formData: any) => {
        try {
            const isEdit = !!editData
            const url = isEdit ? `${API_BASE_URL}/org-structure/members/${editData.member_id}` : `${API_BASE_URL}/org-structure/members-with-hierarchy`

            const response = await fetch(url, {
                method: isEdit ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            })

            if (!response.ok) throw new Error('Failed to save member')

            setShowModal(false)
            setEditData(null)
            fetchHierarchy()
        } catch (err) {
            alert('Error saving member: ' + (err instanceof Error ? err.message : 'Unknown error'))
        }
    }

    const handleDeactivate = async (member: OrgMemberHierarchy) => {
        // Check if others report to this person
        const hasSubordinates = members.some(m => m.reports_to_member_id === member.member_id && m.status !== 0)
        if (hasSubordinates) {
            if (!window.confirm('Someone is assigned or reporting to this person. Making them inactive will remove them as their supervisor. Are you sure you want to proceed?')) {
                return
            }
        }

        // Check if they are currently assigned to a signatory role
        if (member.signatory_type) {
            if (!window.confirm('This person is currently assigned to a signatory role. Making them inactive will clear this assignment. Are you sure you want to proceed?')) {
                return
            }
        }

        try {
            const response = await fetch(`${API_BASE_URL}/org-structure/members/${member.member_id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...member,
                    status: 0,
                    signatory_type: null,
                    reports_to_member_id: null
                }),
            })

            if (!response.ok) throw new Error('Failed to deactivate member')
            fetchHierarchy()
        } catch (err) {
            alert('Error deactivating member: ' + (err instanceof Error ? err.message : 'Unknown error'))
        }
    }

    const filteredMembers = useMemo(() => {
        if (!selectedBranch) return []

        let result = members.filter((m) => String(m.branch_id) === String(selectedBranch))
        
        if (viewMode === 'chart') {
            return result.filter((m) => m.status !== 0)
        }

        return result.filter((m) => {
            if (activeTab === 'active') return m.status !== 0
            return m.status === 0
        })
    }, [members, selectedBranch, viewMode, activeTab])

    const processedTreeData = useMemo(() => {
        const buildTree = (data: OrgMemberHierarchy[]): TreeNodeData[] => {
            const idMap: { [key: number]: TreeNodeData } = {}
            const tree: TreeNodeData[] = []
            data.forEach((item) => {
                idMap[item.member_id] = { ...item, children: [] }
            })
            data.forEach((item) => {
                if (item.reports_to_member_id && idMap[item.reports_to_member_id]) {
                    idMap[item.reports_to_member_id].children.push(idMap[item.member_id])
                } else {
                    tree.push(idMap[item.member_id])
                }
            })
            return tree
        }

        const calculateLevels = (nodes: TreeNodeData[], level = 1): void => {
            nodes.forEach((node) => {
                node.level = level
                if (node.children.length > 0) calculateLevels(node.children, level + 1)
            })
        }

        const tree = buildTree(filteredMembers)

        calculateLevels(tree)
        return tree
    }, [filteredMembers])

    if (loading)
        return (
            <div className="d-flex justify-content-center p-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        )

    if (error) return <div className="alert alert-danger">Error: {error}</div>

    return (
        <div className="org-structure-container">
            <div className="d-flex justify-content-between align-items-center">
                <div className="d-flex gap-2 modern-filters">
                    <select
                        className="form-select form-select-sm"
                        style={{ width: '180px' }}
                        value={selectedRegion}
                        onChange={(e) => {
                            setSelectedRegion(e.target.value)
                            setSelectedBranch('')
                        }} >
                        <option value="">All Regions</option>
                        {regions.map((region) => (
                            <option key={region} value={region}>
                                {region}
                            </option>
                        ))}
                    </select>
                    <select className="form-select form-select-sm" style={{ width: '180px' }} value={selectedBranch} onChange={(e) => setSelectedBranch(e.target.value)} disabled={!selectedRegion && branches.length > 0 && regions.length > 0}>
                        <option value="">{selectedRegion ? 'All Branches' : 'Select Region First'}</option>
                        {filteredBranches.map((b) => (
                            <option key={b.branch_id} value={b.branch_id}>
                                {b.branch_name}
                            </option>
                        ))}
                    </select>
                    <button
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                            setEditData(null)
                            setShowModal(true)
                        }}
                        disabled={!selectedBranch}
                    >
                        <i className="bi bi-plus-circle"></i> Add New Position
                    </button>
                </div>

                <div className="approval-queue">
                    <div className="tab-buttons">
                        <button className={`tab-btn ${viewMode === 'chart' ? 'active' : ''}`} onClick={() => setViewMode('chart')}>
                            <i className="bi bi-diagram-3 me-1"></i>
                            Chart View
                        </button>

                        <button className={`tab-btn ${viewMode === 'table' ? 'active' : ''}`} onClick={() => setViewMode('table')}>
                            <i className="bi bi-table me-1"></i>
                            Table View
                        </button>
                    </div>
                </div>
            </div>

            {selectedBranch && viewMode === 'table' && (
                <ul className="nav nav-tabs mb-3 border-0 mt-3" style={{ fontSize: '0.9rem' }}>
                    <li className="nav-item">
                        <button 
                            className={`nav-link border-0 ${activeTab === 'active' ? 'active text-primary fw-bold border-bottom border-primary' : 'text-muted'}`}
                            onClick={() => setActiveTab('active')}
                            style={{ background: 'transparent' }}
                        >
                            Active Positions
                        </button>
                    </li>
                    <li className="nav-item">
                        <button 
                            className={`nav-link border-0 ${activeTab === 'inactive' ? 'active text-primary fw-bold border-bottom border-primary' : 'text-muted'}`}
                            onClick={() => setActiveTab('inactive')}
                            style={{ background: 'transparent' }}
                        >
                            Inactive Positions
                        </button>
                    </li>
                </ul>
            )}

            {!selectedBranch ? (
                <div className="text-center py-5">
                    <div className="mb-3">
                        <i className="bi bi-diagram-3 text-muted" style={{ fontSize: '3rem' }}></i>
                    </div>
                    <h5 className="text-muted">Selection Required</h5>
                    <p className="text-muted small">Please select a Region and a specific Branch to view the organizational hierarchy.</p>
                </div>
            ) : viewMode === 'chart' ? (
                <div className="org-chart-container">
                    <div className="tree">
                        {processedTreeData.length > 0 ? (
                            <ul>
                                {processedTreeData.map((rootNode) => (
                                    <TreeNode
                                        key={rootNode.member_id}
                                        node={rootNode}
                                        onViewActions={(node) => {
                                            setEditData(node)
                                            setShowModal(true)
                                        }}
                                    />
                                ))}
                            </ul>
                        ) : (
                            <div className="text-center py-5 text-muted">
                                <i className="bi bi-diagram-3 d-block mb-3" style={{ fontSize: '2rem opacity: 0.5' }}></i>
                                No members found for this branch.
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="table-responsive approval-queue">
                    <table className="table align-middle">
                        <thead className="table-header-green">
                            <tr>
                                <th>Full Name</th>
                                <th>Position Title</th>
                                <th>Reports To</th>
                                <th>Signatory Role</th>
                                <th className="text-center">Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredMembers.length > 0 ? (
                                filteredMembers.map((member) => (
                                    <tr key={member.member_id}>
                                        <td>
                                            <div className="fw-medium text-dark">{member.full_name}</div>
                                        </td>

                                        <td>{member.position_title}</td>

                                        <td>
                                            {member.reports_to_member_id ? (
                                                <div className="small">
                                                    <div className="fw-bold">{members.find((m) => m.member_id === member.reports_to_member_id)?.full_name}</div>
                                                    <div className="text-muted" style={{ fontSize: '0.9em' }}>{members.find((m) => m.member_id === member.reports_to_member_id)?.position_title}</div>
                                                </div>
                                            ) : (
                                                <span className="text-muted">N/A</span>
                                            )}
                                        </td>

                                        <td>
                                            {member.signatory_type ? (
                                                <span className="badge bg-success text-white py-1 px-3">
                                                    Section {member.signatory_type.split('_')[1].toUpperCase()}
                                                </span>
                                            ) : (
                                                <span className="text-muted small italic">None Assigned</span>
                                            )}
                                        </td>

                                        <td className="text-center">
                                            <div className="d-flex justify-content-center gap-2">
                                                <button
                                                    className="btn btn-sm btn-outline-primary px-3"
                                                    title={activeTab === 'active' ? 'Edit Position' : 'Restore Position'}
                                                    onClick={() => {
                                                        setEditData(member)
                                                        setShowModal(true)
                                                    }}
                                                >
                                                    <i className={`bi bi-${activeTab === 'active' ? 'pencil' : 'arrow-clockwise'} me-1`}></i>
                                                    {activeTab === 'active' ? 'Edit' : 'Restore'}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="text-center py-4 text-muted">
                                        No organization members found for this branch.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            <OrgMemberModal show={showModal} onClose={() => setShowModal(false)} onSave={handleSaveMember} allMembers={members} editData={editData || (selectedBranch ? ({ branch_id: selectedBranch } as any) : null)} />
        </div>
    )
}

export default OrgStructureList
