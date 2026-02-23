import { useState, useEffect, useMemo } from 'react'
import { API_BASE_URL } from '../../../../config/api'
import OrgMemberModal from './OrgMemberModal'
import OrgMemberActionModal from '../../../../components/OrgMemberActionModal'
import ConfirmDeleteModal from '../../../../components/ConfirmDeleteModal'

interface OrgMemberHierarchy {
    member_id: number
    user_id?: number | null
    branch_id?: string | null
    full_name: string
    position_title: string
    reports_to_member_id: number | null
    level?: number // To be calculated or fetched
}

interface TreeNodeData extends OrgMemberHierarchy {
    children: TreeNodeData[]
}

const TreeNode = ({
    node,
    onEdit,
    onViewActions,
}: {
    node: TreeNodeData
    onEdit: (node: TreeNodeData) => void
    onViewActions: (node: TreeNodeData) => void
}) => {
    return (
        <li>
            {node.member_id !== -1 && (
                <div className={`node-card level-${node.level && node.level <= 4 ? node.level : 4}`}>
                    <div className="node-content">
                        <div className="avatar-placeholder">
                            {node.full_name.charAt(0)}
                        </div>
                        <span className="member-name">{node.full_name}</span>
                        <span className="position-title">{node.position_title}</span>
                    </div>

                    <div className="node-actions-overlay">
                        <button
                            className="btn btn-sm btn-icon"
                            title="View Actions"
                            onClick={() => onViewActions(node)}
                        >
                            <i className="bi bi-pencil"></i>
                        </button>
                    </div>
                </div>
            )}

            {node.children.length > 0 && (
                <ul>
                    {node.children.map((child) => (
                        <TreeNode
                            key={child.member_id}
                            node={child}
                            onEdit={onEdit}
                            onViewActions={onViewActions}
                        />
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

    // Derived regions list
    const regions = useMemo(() => {
        const uniqueRegions = Array.from(new Set(branches.map(b => b.region).filter(Boolean)))
        return uniqueRegions.sort()
    }, [branches])

    // Derived branches list based on selected region
    const filteredBranches = useMemo(() => {
        if (!selectedRegion) return branches
        return branches.filter(b => b.region === selectedRegion)
    }, [branches, selectedRegion])

    // Modal states
    const [showModal, setShowModal] = useState(false)
    const [editData, setEditData] = useState<OrgMemberHierarchy | null>(null)

    const [actionMember, setActionMember] = useState<OrgMemberHierarchy | null>(null)
    const [showConfirmDelete, setShowConfirmDelete] = useState(false)
    const [memberToDelete, setMemberToDelete] = useState<OrgMemberHierarchy | null>(null)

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

    // called AFTER user confirms
    const confirmDeleteMember = async () => {
        if (!memberToDelete) return

        try {
            const response = await fetch(
                `${API_BASE_URL}/org-structure/members/${memberToDelete.member_id}`,
                { method: 'DELETE' }
            )

            if (!response.ok) throw new Error('Failed to delete member')

            setShowConfirmDelete(false)
            setMemberToDelete(null)
            fetchHierarchy()
        } catch (err) {
            alert(
                'Error deleting member: ' +
                (err instanceof Error ? err.message : 'Unknown error')
            )
        }
    }

    // Re-calculate tree only when members change or branch/region filter changes
    const filteredMembers = useMemo(() => {
        // 0. If branch is not selected, return empty as per user requirement to avoid clutter
        if (!selectedBranch) return []

        let result = members

        // 1. Filter by branch (mandatory for display)
        return result.filter((m) => String(m.branch_id) === String(selectedBranch))
    }, [members, selectedBranch])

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

        if (tree.length > 1) {
            const virtualRoot: TreeNodeData = {
                member_id: -1,
                full_name: 'Organization',
                position_title: '',
                reports_to_member_id: null,
                level: 0,
                children: tree,
            }
            calculateLevels([virtualRoot])
            return [virtualRoot]
        }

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
            <div className="d-flex justify-content-between align-items-center mb-3">
                <div className="d-flex gap-2">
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

                    <select
                        className="form-select form-select-sm"
                        style={{ width: '180px' }}
                        value={selectedRegion}
                        onChange={(e) => {
                            setSelectedRegion(e.target.value)
                            setSelectedBranch('') // Reset branch when region changes
                        }}
                    >
                        <option value="">All Regions</option>
                        {regions.map((region) => (
                            <option key={region} value={region}>
                                {region}
                            </option>
                        ))}
                    </select>

                    <select
                        className="form-select form-select-sm"
                        style={{ width: '180px' }}
                        value={selectedBranch}
                        onChange={(e) => setSelectedBranch(e.target.value)}
                        disabled={!selectedRegion && branches.length > 0 && regions.length > 0}
                    >
                        <option value="">{selectedRegion ? 'All Branches' : 'Select Region First'}</option>
                        {filteredBranches.map((b) => (
                            <option key={b.branch_id} value={b.branch_id}>
                                {b.branch_name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="approval-queue">
                    <div className="tab-buttons">
                        <button
                            className={`tab-btn ${viewMode === 'chart' ? 'active' : ''}`}
                            onClick={() => setViewMode('chart')}
                        >
                            <i className="bi bi-diagram-3 me-1"></i>
                            Chart View
                        </button>

                        <button
                            className={`tab-btn ${viewMode === 'table' ? 'active' : ''}`}
                            onClick={() => setViewMode('table')}
                        >
                            <i className="bi bi-table me-1"></i>
                            Table View
                        </button>
                    </div>
                </div>
            </div>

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
                                        onEdit={(node) => {
                                            setEditData(node)
                                            setShowModal(true)
                                        }}
                                        onViewActions={(node) => setActionMember(node)}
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
                                <th className="text-center">Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredMembers.length > 0 ? (
                                filteredMembers.map((member) => (
                                    <tr key={member.member_id}>
                                        <td>
                                            <div className="fw-medium">{member.full_name}</div>
                                        </td>

                                        <td>{member.position_title}</td>

                                        <td>
                                            {members.find(
                                                (m) =>
                                                    m.member_id ===
                                                    member.reports_to_member_id
                                            )?.full_name || (
                                                    <span className="text-muted">N/A</span>
                                                )}
                                        </td>

                                        <td className="text-center">
                                            <button
                                                className="btn btn-sm edit-btn px-3"
                                                title="View Actions"
                                                onClick={() => setActionMember(member)}
                                            >
                                                <i className="bi bi-eye me-0"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="text-center py-4 text-muted"
                                    >
                                        No organization members found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {actionMember && (
                <OrgMemberActionModal
                    memberName={actionMember.full_name}
                    positionTitle={actionMember.position_title}
                    onClose={() => setActionMember(null)}
                    onEdit={() => {
                        setEditData(actionMember)
                        setShowModal(true)
                        setActionMember(null)
                    }}
                    onDelete={() => {
                        setActionMember(null)
                        setMemberToDelete(actionMember)
                        setShowConfirmDelete(true)
                    }}
                />
            )}
            <OrgMemberModal 
                show={showModal} 
                onClose={() => setShowModal(false)} 
                onSave={handleSaveMember} 
                allMembers={members} 
                editData={editData || (selectedBranch ? { branch_id: selectedBranch } as any : null)} 
            />
            {showConfirmDelete && memberToDelete && (
                <ConfirmDeleteModal
                    title="Delete Position"
                    message={`Are you sure you want to delete "${memberToDelete.position_title}" assigned to ${memberToDelete.full_name}? This action cannot be undone.`}
                    onCancel={() => {
                        setShowConfirmDelete(false)
                        setMemberToDelete(null)
                    }}
                    onConfirm={confirmDeleteMember}
                />
            )}
        </div>
    )
}

export default OrgStructureList
