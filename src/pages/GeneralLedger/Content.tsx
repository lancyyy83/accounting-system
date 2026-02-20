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

    // Currencies and Exchange Rates
    const [selectedCurrency, setSelectedCurrency] = useState('PHP')
    const [tableCurrencies, setTableCurrencies] = useState<Record<string, string>>({})
    const [exchangeRates, setExchangeRates] = useState<Record<string, number>>({ PHP: 1 })
    const supportedCurrencies = ['PHP', 'USD', 'EUR', 'JPY', 'GBP', 'AUD', 'CAD', 'SGD', 'CNY', 'HKD']

    // Signatories
    const [signatories, setSignatories] = useState<{ accountant?: string }>({})

    useEffect(() => {
        fetchFunds()
        fetchDepartments()
        fetchLedger()
        fetchExchangeRates()
        fetchSignatories()
    }, [])

    useEffect(() => {
        fetchLedger()
    }, [selectedFundId, selectedDeptId, startDate, endDate, accountCode])

    useEffect(() => {
        fetchDepartments()
    }, [selectedFundId])

    useEffect(() => {
        if (exchangeRates && Object.keys(exchangeRates).length > 1) {
            console.log('Exchange rates updated:', exchangeRates)
        }
    }, [exchangeRates])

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

    const fetchExchangeRates = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/exchange-rates/latest/PHP`)
            const data = await response.json()
            if (data.conversion_rates) {
                setExchangeRates(data.conversion_rates)
            }
        } catch (error) {
            console.error('Exchange Rate Fetch Error:', error)
        }
    }

    const fetchSignatories = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/org-structure/members`)
            if (response.ok) {
                const members = await response.json()
                const sigs: any = {}
                members.forEach((m: any) => {
                    if (m.signatory_role === 'accountant') sigs.accountant = m.full_name
                })
                setSignatories(sigs)
            }
        } catch (error) {
            console.error('Error fetching signatories:', error)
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

    const conversionFactor = exchangeRates[selectedCurrency] || 1
    const isRateLoaded = exchangeRates[selectedCurrency] !== undefined

    const formatMoney = (amount: number | string) => {
        const converted = Number(amount) * (isRateLoaded ? conversionFactor : 1)
        return converted.toLocaleString('en-US', {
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
                        const userStr = localStorage.getItem('user')
                        const user = userStr ? JSON.parse(userStr) : null
                        const preparedBy = user ? `${user.first_name} ${user.last_name}` : 'System User'
                        const preparedByRole = user?.designation
                        
                        const hasTableOverrides = Object.keys(tableCurrencies).length > 0
                        const exportCurrency = hasTableOverrides ? 'Mixed' : selectedCurrency
                        generateReportFile({
                            reportType: 'ledger',
                            startDate: startDate || new Date(new Date().getFullYear(), 0, 1).toISOString(),
                            endDate: endDate || new Date().toISOString(),
                            format: 'pdf',
                            paperSize: 'A4',
                            reportName: `General-Ledger-${exportCurrency}-${new Date().toISOString().split('T')[0]}`,
                            data: ledgerData,
                            currency: selectedCurrency,
                            conversionFactor: conversionFactor,
                            tableCurrencies: tableCurrencies,
                            exchangeRates: exchangeRates,
                            preparedBy: preparedBy,
                            preparedByRole: preparedByRole,
                            chiefAccountant: signatories.accountant,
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
                            <i className="bi bi-cash-stack"></i>
                            Currency
                        </label>
                        <select
                            value={selectedCurrency}
                            onChange={(e) => setSelectedCurrency(e.target.value)}
                        >
                            {supportedCurrencies.map((ccy) => (
                                <option key={ccy} value={ccy}>
                                    {ccy}
                                </option>
                            ))}
                        </select>
                        {selectedCurrency !== 'PHP' && (
                            <div className="small text-muted mt-1" style={{ fontSize: '0.75rem' }}>
                                {isRateLoaded ? (
                                    <span>Rate: 1 PHP = {conversionFactor.toFixed(5)} {selectedCurrency}</span>
                                ) : (
                                    <span className="text-danger small"><i className="bi bi-exclamation-triangle-fill"></i> API error or loading...</span>
                                )}
                            </div>
                        )}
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
                                setSelectedCurrency('PHP')
                                setTableCurrencies({})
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
                        const tableCcy = tableCurrencies[code] || selectedCurrency
                        const tableFactor = exchangeRates[tableCcy] || 1
                        const tableIsRateLoaded = exchangeRates[tableCcy] !== undefined

                        const formatLocalMoney = (amount: number | string) => {
                            const converted = Number(amount) * (tableIsRateLoaded ? tableFactor : 1)
                            return converted.toLocaleString('en-US', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                            })
                        }

                        return (
                            <div key={code} className="account-ledger-section mb-5 bg-white shadow-sm overflow-hidden border">
                                <div className="account-header d-flex justify-content-between align-items-center">
                                    <div className="account-title d-flex align-items-center flex-wrap gap-2">
                                        <span className="badge me-1">{code}</span>
                                        <h5 className="mb-0">{accountName}</h5>
                                        <div className="ms-2">
                                            <select
                                                className="form-select form-select-sm py-0 ms-1"
                                                style={{ width: '85px', height: '28px', fontSize: '0.75rem', borderColor: '#6fab23', color: '#6fab23', fontWeight: 'bold' }}
                                                value={tableCcy}
                                                onChange={(e) => setTableCurrencies((prev) => ({ ...prev, [code]: e.target.value }))}
                                            >
                                                {supportedCurrencies.map((ccy) => (
                                                    <option key={ccy} value={ccy}>
                                                        {ccy}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        {tableCcy !== 'PHP' && (
                                            <div className="ms-2 small text-muted d-flex align-items-center" style={{ fontSize: '0.7rem' }}>
                                                {tableIsRateLoaded ? (
                                                    <span className="badge bg-light text-dark border">
                                                        <i className="bi bi-info-circle me-1"></i>
                                                        1 PHP = {tableFactor.toFixed(5)} {tableCcy}
                                                    </span>
                                                ) : (
                                                    <span className="text-danger">Error loading rate</span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                    <div className="d-flex align-items-center gap-3">
                                        <div className="small text-muted fw-medium">{accountEntries.length} Transactions</div>
                                        <button
                                            className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
                                            style={{ fontSize: '0.75rem', padding: '4px 10px' }}
                                            onClick={() => {
                                                const userStr = localStorage.getItem('user')
                                                const user = userStr ? JSON.parse(userStr) : null
                                                const preparedBy = user ? `${user.first_name} ${user.last_name}` : 'System User'
                                                const preparedByRole = user?.designation
                                                
                                                generateReportFile({
                                                    reportType: 'ledger',
                                                    startDate: startDate || new Date(new Date().getFullYear(), 0, 1).toISOString(),
                                                    endDate: endDate || new Date().toISOString(),
                                                    format: 'pdf',
                                                    paperSize: 'A4',
                                                    reportName: `Ledger-${code}-${tableCcy}-${new Date().toISOString().split('T')[0]}`,
                                                    data: accountEntries,
                                                    currency: tableCcy,
                                                    conversionFactor: tableFactor,
                                                    tableCurrencies: { [code]: tableCcy },
                                                    exchangeRates: exchangeRates,
                                                    preparedBy: preparedBy,
                                                    preparedByRole: preparedByRole,
                                                    chiefAccountant: signatories.accountant,
                                                })
                                            }}
                                        >
                                            <i className="bi bi-file-earmark-pdf"></i>
                                            Export PDF
                                        </button>
                                    </div>
                                </div>
                                <div className="table-responsive">
                                    <table className="table table-hover align-middle mb-0">
                                        <thead>
                                            <tr>
                                                <th className="ps-4">Date</th>
                                                <th>Reference</th>
                                                <th>Particulars / Payee</th>
                                                <th className="text-end">Debit ({tableCcy})</th>
                                                <th className="text-end">Credit ({tableCcy})</th>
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
                                                            {debit > 0 ? formatLocalMoney(debit) : '-'}
                                                        </td>
                                                        <td className="text-end fw-medium text-danger">{credit > 0 ? formatLocalMoney(credit) : '-'}</td>
                                                        <td className="text-center">
                                                            {credit > 0 ? (
                                                                <span className={`status-badge ${entry.credit_status ? 'paid' : 'unpaid'}`}>{entry.credit_status ? 'PAID' : 'UNPAID'}</span>
                                                            ) : (
                                                                <span className="text-muted small">-</span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                )
                                            })}
                                        </tbody>
                                        <tfoot className="table-light border-top-2">
                                            <tr className="fw-bold">
                                                <td colSpan={3} className="text-end ps-3">
                                                    Account Total ({tableCcy}):
                                                </td>
                                                <td className="text-end text-success">{formatLocalMoney(accountEntries.reduce((sum, e) => sum + (parseFloat(e.debit as string) || 0), 0))}</td>
                                                <td className="text-end text-danger">{formatLocalMoney(accountEntries.reduce((sum, e) => sum + (parseFloat(e.credit as string) || 0), 0))}</td>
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
