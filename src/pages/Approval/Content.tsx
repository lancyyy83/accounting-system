import { useState, useEffect, useRef } from 'react'
import { API_BASE_URL } from '../../config/api'
import { parseUacsExcel, parseFundClusterExcel, parseProgramProjectExcel } from '../../utils/excelParser'
import type { UacsOption, FundClusterOption, ProgramProjectOption } from '../../utils/excelParser'
import uacsFile from '../../assets/List of Sub-Object Code - 20260208.xlsx'
import fundClusterFile from '../../assets/List of Fund Cluster - 20260208.xlsx'
import programProjectFile from '../../assets/List of Program_Project - 20260208.xlsx'

import type { DataItem, ObligationDetail } from './types'
import ApprovalFilters from './ApprovalFilters'
import ApprovalTable from './ApprovalTable'
import EditEntryModal from './EditEntryModal'
import SummaryModal from './SummaryModal'
import ObligationDetailsModal from './ObligationDetailsModal'
import JevDetailsModal from './JevDetailsModal'
import SuccessModal from '../../components/SuccessModal'
import { getCurrentUserActionPermissions } from '../../config/routeAccess'

function Content() {
    const permissions = getCurrentUserActionPermissions()
    const approvalPermissions = permissions?.approvalQueue
    const canMoveToFinal = approvalPermissions?.canMoveToFinal ?? false
    const canApproveFinal = approvalPermissions?.canApproveFinal ?? false
    const canReject = approvalPermissions?.canReject ?? false
    const canReturnForVerification = approvalPermissions?.canReturnForVerification ?? false
    const canViewPending = canMoveToFinal
    const canViewFinal = canApproveFinal || canReturnForVerification || canReject

    const [activeTab, setActiveTab] = useState<'pending' | 'final'>(() => (canViewPending ? 'pending' : 'final'))
    const [typeFilter, setTypeFilter] = useState<'All' | 'OBR' | 'JEV'>('All')
    const [selectedRows, setSelectedRows] = useState<(number | string)[]>([])
    const [editingItem, setEditingItem] = useState<DataItem | null>(null)
    const [selectedObligation, setSelectedObligation] = useState<ObligationDetail | null>(null)
    const [selectedJev, setSelectedJev] = useState<any | null>(null)
    const [search, setSearch] = useState('')
    const [showFilter, setShowFilter] = useState(false)
    const [startDate, setStartDate] = useState('')
    const [endDate, setEndDate] = useState('')
    const [showSummary, setShowSummary] = useState(false)
    const [showSuccess, setShowSuccess] = useState(false)
    const filterRef = useRef<HTMLDivElement>(null)

    const [pendingData, setPendingData] = useState<DataItem[]>([])
    const [finalApprovalData, setFinalApprovalData] = useState<DataItem[]>([])
    const [uacsOptions, setUacsOptions] = useState<UacsOption[]>([])
    const [fundClusterOptions, setFundClusterOptions] = useState<FundClusterOption[]>([])
    const [programProjectOptions, setProgramProjectOptions] = useState<ProgramProjectOption[]>([])

    useEffect(() => {
        fetchObligations()
        loadExcelData()
    }, [])

    useEffect(() => {
        if (activeTab === 'pending' && !canViewPending && canViewFinal) {
            setActiveTab('final')
        }
        if (activeTab === 'final' && !canViewFinal && canViewPending) {
            setActiveTab('pending')
        }
    }, [activeTab, canViewPending, canViewFinal])

    const loadExcelData = async () => {
        const uacsData = await parseUacsExcel(uacsFile)
        const fundClusterData = await parseFundClusterExcel(fundClusterFile)
        const programProjectData = await parseProgramProjectExcel(programProjectFile)
        setUacsOptions(uacsData)
        setFundClusterOptions(fundClusterData)
        setProgramProjectOptions(programProjectData)
    }

    const fetchObligationDetails = async (obrId: string) => {
        try {
            const response = await fetch(`${API_BASE_URL}/obligations/${obrId}`)
            return await response.json()
        } catch (error) {
            console.error('Error fetching obligation details:', error)
            return null
        }
    }

    const getUacsDescription = (uacsCode: string): string => {
        const uacsOption = uacsOptions.find((option) => option.value === uacsCode)
        return uacsOption ? uacsOption.label : uacsCode
    }

    const getFundClusterDescription = (fundClusterCode: string): string => {
        const fundClusterOption = fundClusterOptions.find((option) => option.value === fundClusterCode)
        return fundClusterOption ? fundClusterOption.label : fundClusterCode
    }

    const getProgramProjectDescription = (mfoPapCode: string): string => {
        const programProjectOption = programProjectOptions.find((option) => option.value === mfoPapCode)
        return programProjectOption ? programProjectOption.label : mfoPapCode
    }

    const fetchObligations = async () => {
        try {
            const [obrRes, jevRes] = await Promise.all([fetch(`${API_BASE_URL}/obligations`), fetch(`${API_BASE_URL}/jev`)])

            const obrData = await obrRes.json()
            const jevData = await jevRes.json()

            const formattedObr: DataItem[] = obrData.map((item: any) => {
                let uiStatus: 'pending' | 'final' | null = null
                if (item.status === 0 || item.status === 'pending') uiStatus = 'pending'
                if (item.status === 1 || item.status === 'final') uiStatus = 'final'

                return {
                    id: item.obr_id || item.id,
                    jevNo: item.obr_id || `OBR-${String(item.id).padStart(4, '0')}`,
                    type: 'OBR',
                    date: item.date || item.created_at?.split('T')[0] || '',
                    uacsCode: item.uacs || item.uacsCode || item.lineItems?.[0]?.uacs || '—',
                    description: item.purpose || item.description || '—',
                    amount: `₱${Number(item.amount || 0).toLocaleString('en-PH', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                    })}`,
                    status: uiStatus || undefined,
                }
            })

            const formattedJev: DataItem[] = jevData.map((item: any) => {
                let uiStatus: 'pending' | 'final' | null = null
                if (item.status === 0) uiStatus = 'pending'
                if (item.status === 1) uiStatus = 'final'

                return {
                    id: item.jev_id,
                    jevNo: item.jev_id,
                    type: 'JEV',
                    date: item.jev_date || item.created_at?.split('T')[0] || '',
                    uacsCode: '—',
                    description: item.comments || '—',
                    amount: `₱${Number(item.obr_amount || 0).toLocaleString('en-PH', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                    })}`,
                    status: uiStatus || undefined,
                }
            })

            const allData = [...formattedObr, ...formattedJev]
            setPendingData(allData.filter((i) => i.status === 'pending'))
            setFinalApprovalData(allData.filter((i) => i.status === 'final'))
        } catch (err) {
            console.error('Failed to fetch data', err)
        }
    }

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
                setShowFilter(false)
            }
        }
        if (showFilter) document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [showFilter])

    const baseData = activeTab === 'pending' ? pendingData : finalApprovalData

    const currentData = baseData.filter((item) => {
        const matchesSearch = (item.jevNo ?? '').toLowerCase().includes(search.toLowerCase()) || (item.description ?? '').toLowerCase().includes(search.toLowerCase()) || (item.uacsCode ?? '').toLowerCase().includes(search.toLowerCase())

        const itemDate = item.date ? new Date(item.date) : null
        const matchesStartDate = !startDate || (itemDate && itemDate >= new Date(startDate))
        const matchesEndDate = !endDate || (itemDate && itemDate <= new Date(endDate))
        const matchesType = typeFilter === 'All' || item.type === typeFilter

        return matchesSearch && matchesStartDate && matchesEndDate && matchesType
    })

    const handleRowSelect = (id: number | string) => {
        setSelectedRows((prev) => (prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id]))
    }

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSelectedRows(e.target.checked ? currentData.map((item) => item.id) : [])
    }

    const handleViewSelected = () => setShowSummary(true)

    const getSelectedItems = (): DataItem[] => baseData.filter((item) => selectedRows.includes(item.id))

    const calculateTotal = (items: DataItem[]): string => {
        const total = items.reduce((sum, item) => {
            const amount = parseFloat(item.amount.replace(/[₱,]/g, '')) || 0
            return sum + amount
        }, 0)

        return `₱${total.toLocaleString('en-PH', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`
    }

    const handleSaveChanges = async () => {
        const canProcess = activeTab === 'pending' ? canMoveToFinal : canApproveFinal
        if (!canProcess) return
        try {
            const isMovingToFinal = activeTab === 'pending'

            // Get current user from localStorage
            const userStr = localStorage.getItem('user')
            const user = userStr ? JSON.parse(userStr) : null

            await Promise.all(
                selectedRows.map((id) => {
                    const item = baseData.find((i) => i.id === id)
                    const endpoint = item?.type === 'OBR' ? 'obligations' : 'jev'
                    return fetch(isMovingToFinal ? `${API_BASE_URL}/${endpoint}/${id}/move-final` : `${API_BASE_URL}/${endpoint}/${id}/approve`, {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            userId: user?.user_id,
                        }),
                    })
                }),
            )

            setShowSummary(false)

            await fetchObligations()

            if (isMovingToFinal) {
                setActiveTab('final')
            }

            setShowSuccess(true)

            setTimeout(() => {
                setShowSuccess(false)
                setSelectedRows([])
            }, 2500)
        } catch (err) {
            console.error('Approval failed', err)
        }
    }

    const handleRemoveFromSelection = (id: number | string) => setSelectedRows((prev) => prev.filter((rowId) => rowId !== id))

    const handleViewObligation = async (id: number | string) => {
        const item = [...pendingData, ...finalApprovalData].find((i) => i.id === id)
        if (!item) return

        if (item.type === 'OBR') {
            const details = await fetchObligationDetails(id as string)
            if (details) {
                setSelectedObligation(details)
            }
        } else {
            try {
                const response = await fetch(`${API_BASE_URL}/jev/${id}`)
                const details = await response.json()
                if (details) {
                    setSelectedJev(details)
                }
            } catch (error) {
                console.error('Error fetching JEV details:', error)
            }
        }
    }

    const handleMoveToFinal = async (id: string, type: 'OBR' | 'JEV') => {
        try {
            const userStr = localStorage.getItem('user')
            const user = userStr ? JSON.parse(userStr) : null
            const endpoint = type === 'OBR' ? 'obligations' : 'jev'

            await fetch(`${API_BASE_URL}/${endpoint}/${id}/move-final`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user?.user_id }),
            })

            setSelectedObligation(null)
            setSelectedJev(null)
            await fetchObligations()
            setActiveTab('final')
            setShowSuccess(true)
            setTimeout(() => setShowSuccess(false), 2500)
        } catch (err) {
            console.error('Failed to move to final', err)
        }
    }

    const handleApproveObligation = async (obrId: string) => {
        try {
            const userStr = localStorage.getItem('user')
            const user = userStr ? JSON.parse(userStr) : null

            await fetch(`${API_BASE_URL}/obligations/${obrId}/approve`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user?.user_id }),
            })

            setSelectedObligation(null)
            await fetchObligations()
            setShowSuccess(true)
            setTimeout(() => setShowSuccess(false), 2500)
        } catch (err) {
            console.error('Approval failed', err)
        }
    }

    const handleApproveJev = async (jevId: string) => {
        try {
            const userStr = localStorage.getItem('user')
            const user = userStr ? JSON.parse(userStr) : null

            await fetch(`${API_BASE_URL}/jev/${jevId}/approve`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user?.user_id }),
            })

            setSelectedJev(null)
            await fetchObligations()
            setShowSuccess(true)
            setTimeout(() => setShowSuccess(false), 2500)
        } catch (err) {
            console.error('JEV Approval failed', err)
        }
    }

    const handleRejectJev = async (jevId: string, rejectMsg: string) => {
        try {
            const userStr = localStorage.getItem('user')
            const user = userStr ? JSON.parse(userStr) : null

            await fetch(`${API_BASE_URL}/jev/${jevId}/reject`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user?.user_id, rejectMsg }),
            })

            setSelectedJev(null)
            await fetchObligations()
            setShowSuccess(true)
            setTimeout(() => setShowSuccess(false), 2500)
        } catch (err) {
            console.error('JEV Rejection failed', err)
        }
    }

    const handleRejectObligation = async (obrId: string, rejectMsg: string) => {
        try {
            const userStr = localStorage.getItem('user')
            const user = userStr ? JSON.parse(userStr) : null

            await fetch(`http://localhost:3001/api/obligations/${obrId}/reject`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user?.user_id, rejectMsg }),
            })

            setSelectedObligation(null)
            await fetchObligations()
            setShowSuccess(true)
            setTimeout(() => setShowSuccess(false), 2500)
        } catch (err) {
            console.error('Obligation Rejection failed', err)
        }
    }

    const handleReturnForVerification = async (id: string, type: 'OBR' | 'JEV') => {
        try {
            const userStr = localStorage.getItem('user')
            const user = userStr ? JSON.parse(userStr) : null
            const endpoint = type === 'OBR' ? 'obligations' : 'jev'
            await fetch(`${API_BASE_URL}/${endpoint}/${id}/return-verification`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user?.user_id }),
            })

            setSelectedObligation(null)
            setSelectedJev(null)
            await fetchObligations()
            setActiveTab('pending')
            setShowSuccess(true)
            setTimeout(() => setShowSuccess(false), 2500)
        } catch (err) {
            console.error('Return for verification failed', err)
        }
    }

    const handleEdit = (id: number | string) => {
        const allData = [...pendingData, ...finalApprovalData]
        const item = allData.find((data) => data.id === id)
        if (item) setEditingItem({ ...item })
    }

    const handleAmountChange = (value: string) => {
        if (!editingItem) return
        setEditingItem({ ...editingItem, amount: value })
    }

    const handleAmountBlur = () => {
        if (!editingItem) return
        const numeric = parseFloat(editingItem.amount.replace(/[₱,]/g, '')) || 0
        setEditingItem({
            ...editingItem,
            amount: `₱${numeric.toLocaleString('en-PH', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            })}`,
        })
    }

    return (
        <div className="approval-surface p-4">
            <div className="approval-queue shadow-main">
                <div className="d-flex justify-content-between align-items-start mb-4">
                    <div>
                        <h5 className="mb-0 fw-bold">Approval Queue</h5>
                        <small className="text-muted">Review and approve pending transactions</small>
                    </div>
                </div>

                <ApprovalFilters search={search} setSearch={setSearch} typeFilter={typeFilter} setTypeFilter={setTypeFilter} activeTab={activeTab} setActiveTab={setActiveTab} setSelectedRows={setSelectedRows} showFilter={showFilter} setShowFilter={setShowFilter} startDate={startDate} setStartDate={setStartDate} endDate={endDate} setEndDate={setEndDate} filterRef={filterRef} canViewPending={canViewPending} canViewFinal={canViewFinal} />

                <ApprovalTable currentData={currentData} handleViewObligation={handleViewObligation} selectedRows={selectedRows} handleRowSelect={handleRowSelect} handleSelectAll={handleSelectAll} showSummaryButton={true} handleViewSelected={handleViewSelected} canSelect={activeTab === 'pending' ? canMoveToFinal : canApproveFinal} canProcessSelection={activeTab === 'pending' ? canMoveToFinal : canApproveFinal} />

                {editingItem && <EditEntryModal editingItem={editingItem} setEditingItem={setEditingItem} handleAmountChange={handleAmountChange} handleAmountBlur={handleAmountBlur} activeTab={activeTab} setPendingData={setPendingData} setFinalApprovalData={setFinalApprovalData} />}

                {showSummary && <SummaryModal setShowSummary={setShowSummary} activeTab={activeTab} selectedItems={getSelectedItems()} handleRemoveFromSelection={handleRemoveFromSelection} calculateTotal={calculateTotal} handleSaveChanges={handleSaveChanges} canSubmit={activeTab === 'pending' ? canMoveToFinal : canApproveFinal} />}

                {showSuccess && <SuccessModal isOpen={showSuccess} title="Success!" message={activeTab === 'pending' ? 'Items moved for final approval successfully' : 'Items approved successfully'} onClose={() => setShowSuccess(false)} />}

                {selectedObligation && (
                    <ObligationDetailsModal
                        selectedObligation={selectedObligation}
                        setSelectedObligation={setSelectedObligation}
                        activeTab={activeTab}
                        handleReturnForVerification={handleReturnForVerification}
                        handleMoveToFinal={handleMoveToFinal}
                        handleApproveObligation={handleApproveObligation}
                        handleRejectObligation={handleRejectObligation}
                        getFundClusterDescription={getFundClusterDescription}
                        getProgramProjectDescription={getProgramProjectDescription}
                        getUacsDescription={getUacsDescription}
                        canMoveToFinal={canMoveToFinal}
                        canApproveFinal={canApproveFinal}
                        canReturnForVerification={canReturnForVerification}
                    />
                )}

                {selectedJev && <JevDetailsModal selectedJev={selectedJev} setSelectedJev={setSelectedJev} activeTab={activeTab} handleReturnForVerification={handleReturnForVerification} handleMoveToFinal={handleMoveToFinal} handleApproveJev={handleApproveJev} handleRejectJev={handleRejectJev} canMoveToFinal={canMoveToFinal} canApproveFinal={canApproveFinal} canReject={canReject} canReturnForVerification={canReturnForVerification} />}
            </div>
        </div>
    )
}

export default Content
