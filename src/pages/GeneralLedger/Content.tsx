import { useState, useEffect } from 'react'
import { API_BASE_URL } from '../../config/api'
import { generateReportFile } from '../Reports/ReportGenerator'

type LedgerEntry = {
    jev_id: string
    jev_date: string
    payee: string
    purpose: string
    fund_name: string
    dept_name: string
    uacs_code: string
    account_name: string
    debit: number | string
    credit: number | string
    credit_status: boolean
}

type Fund = {
    fund_id: string
    fund_name: string
}

type Department = {
    dept_id: string
    dept_name: string
}

function Content() {
    const [ledgerData, setLedgerData] = useState<LedgerEntry[]>([])
    const [loading, setLoading] = useState(false)
    const [funds, setFunds] = useState<Fund[]>([])
    const [departments, setDepartments] = useState<Department[]>([])

    // Filters
    const [selectedFundId, setSelectedFundId] = useState('')
    const [selectedDeptId, setSelectedDeptId] = useState('')
    const [startDate, setStartDate] = useState('')
    const [endDate, setEndDate] = useState('')
    const [accountCode, setAccountCode] = useState('')

    useEffect(() => {
        fetchFunds()
        fetchDepartments()
        fetchLedger()
    }, [])

    useEffect(() => {
        fetchLedger()
    }, [selectedFundId, selectedDeptId, startDate, endDate, accountCode])

    useEffect(() => {
        fetchDepartments()
    }, [selectedFundId])

    const fetchFunds = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/funds`)
            const data = await response.json()
            setFunds(data)
        } catch (error) {
            console.error('Error fetching funds:', error)
        }
    }

    const fetchDepartments = async () => {
        try {
            const params = new URLSearchParams()
            if (selectedFundId) params.append('fundId', selectedFundId)
            const response = await fetch(`${API_BASE_URL}/budget-monitoring/departments-by-fund?${params.toString()}`)
            const data = await response.json()
            setDepartments(data)
        } catch (error) {
            console.error('Error fetching departments:', error)
        }
    }

    const fetchLedger = async () => {
        setLoading(true)
        try {
            const params = new URLSearchParams()
            if (selectedFundId) params.append('fundId', selectedFundId)
            if (selectedDeptId) params.append('deptId', selectedDeptId)
            if (accountCode) params.append('accountCode', accountCode)
            if (startDate) params.append('startDate', startDate)
            if (endDate) params.append('endDate', endDate)

            const response = await fetch(`${API_BASE_URL}/reports/general-ledger?${params.toString()}`)
            const data = await response.json()
            setLedgerData(data || [])
        } catch (error) {
            console.error('Error fetching ledger:', error)
            setLedgerData([])
        } finally {
            setLoading(false)
        }
    }

    // Grouping data by UACS code for the ledger view
    const accounts = Array.from(new Set(ledgerData.map((item) => item.uacs_code)))

    const formatMoney = (amount: number | string) => {
        return Number(amount).toLocaleString('en-PH', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })
    }

    return (
        <div className="general-ledger-content pt-3">
            <div className="d-flex justify-content-between align-items-center mb-4 pe-2">
                <div>
                    <h4 className="fw-bold mb-0">General Ledger</h4>
                    <p className="text-muted small mb-0">Track all journal entries by account classification</p>
                </div>
                <button
                    className="btn btn-primary d-flex align-items-center gap-2"
                    onClick={() => {
                        generateReportFile({
                            reportType: 'ledger',
                            startDate: startDate || new Date(new Date().getFullYear(), 0, 1).toISOString(),
                            endDate: endDate || new Date().toISOString(),
                            format: 'pdf',
                            paperSize: 'A4',
                            reportName: `General-Ledger-${new Date().toISOString().split('T')[0]}`,
                            data: ledgerData,
                        })
                    }}
                    disabled={ledgerData.length === 0}
                >
                    <i className="bi bi-printer"></i>
                    Export PDF
                </button>
            </div>

            <div className="ledger-filter-modern mb-4 me-2">
                <div className="ledger-filter-grid">

                    <div className="ledger-filter-item">
                        <label>
                            <i className="bi bi-folder2-open"></i>
                            Fund
                        </label>
                        <select
                            value={selectedFundId}
                            onChange={(e) => setSelectedFundId(e.target.value)}
                        >
                            <option value="">All Funds</option>
                            {funds.map((f) => (
                                <option key={f.fund_id} value={f.fund_id}>
                                    {f.fund_name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="ledger-filter-item">
                        <label>
                            <i className="bi bi-building"></i>
                            Department
                        </label>
                        <select
                            value={selectedDeptId}
                            onChange={(e) => setSelectedDeptId(e.target.value)}
                        >
                            <option value="">All Departments</option>
                            {departments.map((d) => (
                                <option key={d.dept_id} value={d.dept_id}>
                                    {d.dept_name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="ledger-filter-item">
                        <label>
                            <i className="bi bi-upc-scan"></i>
                            UACS Code
                        </label>
                        <input
                            type="text"
                            placeholder="Search code..."
                            value={accountCode}
                            onChange={(e) => setAccountCode(e.target.value)}
                        />
                    </div>

                    <div className="ledger-filter-item">
                        <label>
                            <i className="bi bi-calendar-date"></i>
                            Start Date
                        </label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                        />
                    </div>

                    <div className="ledger-filter-item">
                        <label>
                            <i className="bi bi-calendar-date"></i>
                            End Date
                        </label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                        />
                    </div>

                    <div className="ledger-filter-actions">
                        <button
                            onClick={() => {
                                setSelectedFundId('')
                                setSelectedDeptId('')
                                setStartDate('')
                                setEndDate('')
                                setAccountCode('')
                            }}
                        >
                            <i className="bi bi-arrow-counterclockwise"></i>
                            Reset
                        </button>
                    </div>

                </div>
            </div>

            {loading ? (
                <div className="text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                </div>
            ) : ledgerData.length === 0 ? (
                <div className="text-center py-5 bg-white rounded shadow-sm me-2">
                    <i className="bi bi-journal-x fs-1 text-muted"></i>
                    <p className="mt-2 text-muted">No ledger entries found for the selected filters.</p>
                </div>
            ) : (
                <div className="ledger-tables-container pe-2">
                    {accounts.map((code) => {
                        const accountEntries = ledgerData.filter((e) => e.uacs_code === code)
                        const accountName = accountEntries[0]?.account_name

                        return (
                            <div key={code} className="account-ledger-section mb-5 bg-white shadow-sm overflow-hidden border">
                                <div className="account-header d-flex justify-content-between align-items-center">
                                    <div className="account-title">
                                        <span className="badge me-2">{code}</span>
                                        <h5>{accountName}</h5>
                                    </div>
                                    <div className="small text-muted fw-medium">{accountEntries.length} Transactions</div>
                                </div>
                                <div className="table-responsive">
                                    <table className="table table-hover align-middle mb-0">
                                        <thead>
                                            <tr>
                                                <th className="ps-4">Date</th>
                                                <th>Reference</th>
                                                <th>Particulars / Payee</th>
                                                <th className="text-end">Debit</th>
                                                <th className="text-end">Credit</th>
                                                <th className="text-center">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {accountEntries.map((entry, idx) => {
                                                const debit = parseFloat(entry.debit as string) || 0
                                                const credit = parseFloat(entry.credit as string) || 0

                                                return (
                                                    <tr key={idx}>
                                                        <td className="ps-4 text-muted">{new Date(entry.jev_date).toLocaleDateString()}</td>
                                                        <td className="fw-bold" style={{ color: '#6fab23' }}>
                                                            {entry.jev_id}
                                                        </td>
                                                        <td>
                                                            <div className="fw-bold text-dark">{entry.payee}</div>
                                                            <div className="text-muted small text-truncate" style={{ maxWidth: '400px' }}>
                                                                {entry.purpose || entry.account_name}
                                                            </div>
                                                        </td>
                                                        <td className="text-end fw-medium" style={{ color: '#198754' }}>
                                                            {debit > 0 ? formatMoney(debit) : '-'}
                                                        </td>
                                                        <td className="text-end fw-medium text-danger">{credit > 0 ? formatMoney(credit) : '-'}</td>
                                                        <td className="text-center">{credit > 0 ? <span className={`status-badge ${entry.credit_status ? 'paid' : 'unpaid'}`}>{entry.credit_status ? 'PAID' : 'UNPAID'}</span> : <span className="text-muted small">-</span>}</td>
                                                    </tr>
                                                )
                                            })}
                                        </tbody>
                                        <tfoot className="table-light border-top-2">
                                            <tr className="fw-bold">
                                                <td colSpan={3} className="text-end ps-3">
                                                    Account Total:
                                                </td>
                                                <td className="text-end text-success">{formatMoney(accountEntries.reduce((sum, e) => sum + (parseFloat(e.debit as string) || 0), 0))}</td>
                                                <td className="text-end text-danger">{formatMoney(accountEntries.reduce((sum, e) => sum + (parseFloat(e.credit as string) || 0), 0))}</td>
                                                <td className="text-center text-dark pe-3">-</td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

export default Content
