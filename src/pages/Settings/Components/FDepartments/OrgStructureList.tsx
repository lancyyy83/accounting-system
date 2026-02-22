import { useState, useEffect, useMemo } from 'react'
import { API_BASE_URL } from '../../../../config/api'
import OrgMemberModal from './OrgMemberModal'
import OrgMemberActionModal from '../../../../components/OrgMemberActionModal'
import ConfirmDeleteModal from '../../../../components/ConfirmDeleteModal'

interface OrgMemberHierarchy {
    member_id: number
    full_name: string
    position_title: string
    signatory_role?: string | null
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
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [viewMode, setViewMode] = useState<'chart' | 'table'>('chart')

    // Modal states
    const [showModal, setShowModal] = useState(false)
    const [editData, setEditData] = useState<OrgMemberHierarchy | null>(null)

    const [actionMember, setActionMember] = useState<OrgMemberHierarchy | null>(null)
    const [showConfirmDelete, setShowConfirmDelete] = useState(false)
    const [memberToDelete, setMemberToDelete] = useState<OrgMemberHierarchy | null>(null)

    useEffect(() => {
        fetchHierarchy()
    }, [])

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

    // Re-calculate tree only when members change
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

        const tree = buildTree(members)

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
    }, [members])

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
                <button
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                        setEditData(null)
                        setShowModal(true)
                    }}
                >
                    <i className="bi bi-plus-circle"></i> Add New Position
                </button>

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

            {viewMode === 'chart' ? (
                <div className="org-chart-container">
                    <div className="tree">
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
                    </div>
                </div>
            ) : (
                <div className="table-responsive approval-queue">
                    <table className="table align-middle">
                        <thead className="table-header-green">
                            <tr>
                                <th>Full Name</th>
                                <th>Position Title</th>
                                <th>Signatory Role</th>
                                <th>Reports To</th>
                                <th className="text-center">Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {members.length > 0 ? (
                                members.map((member) => (
                                    <tr key={member.member_id}>
                                        <td>
                                            <div className="fw-medium">{member.full_name}</div>
                                            <small className="text-muted">
                                                {member.position_title}
                                            </small>
                                        </td>

                                        <td>{member.position_title}</td>

                                        <td>
                                            {member.signatory_role === 'requesting_head' && (
                                                <span className="badge bg-info">
                                                    Section A (Requesting)
                                                </span>
                                            )}
                                            {member.signatory_role === 'budget_officer' && (
                                                <span className="badge bg-warning text-dark">
                                                    Section B (Budget)
                                                </span>
                                            )}
                                            {member.signatory_role === 'accountant' && (
                                                <span className="badge bg-primary">
                                                    Section C (Accountant)
                                                </span>
                                            )}
                                            {!member.signatory_role && (
                                                <span className="text-muted small">None</span>
                                            )}
                                        </td>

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
            <OrgMemberModal show={showModal} onClose={() => setShowModal(false)} onSave={handleSaveMember} allMembers={members} editData={editData} />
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
