import { useState } from 'react'
import { generateReportFile } from './ReportGenerator'

type BudgetItem = {
    obr_id: string
    date: string
    code: string
    description: string
    amount: number
    purpose?: string
    particulars?: string
}

type AssetItem = {
    asset_id: string
    name: string
    acquisition_date: string
    acquisition_cost: number
    useful_life: number
    salvage_value: number
    annual_depreciation: number
    accumulated_depreciation: number
    book_value: number
}

type CashFlowData = {
    cashInflow: number
    cashOutflow: number
    netCashFlow: number
}

const API_BASE_URL = 'http://localhost:3001/api'

function Content() {
    const [reportType, setReportType] = useState<'income' | 'balance' | 'cash'>(
        'income',
    )
    const [generated, setGenerated] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const [startDate, setStartDate] = useState('')
    const [endDate, setEndDate] = useState('')

    const [format, setFormat] = useState<'pdf' | 'excel'>('pdf')
    const [paperSize, setPaperSize] = useState('A4')
    const [reportName, setReportName] = useState('')

    // Data states
    const [incomeData, setIncomeData] = useState<BudgetItem[]>([])
    const [balanceData, setBalanceData] = useState<AssetItem[]>([])
    const [cashFlowData, setCashFlowData] = useState<CashFlowData>({
        cashInflow: 0,
        cashOutflow: 0,
        netCashFlow: 0,
    })

    const totalExpenses = incomeData.reduce((sum, e) => sum + Number(e.amount || 0), 0)
    const totalAssets = balanceData.reduce((sum, a) => sum + Number(a.book_value || 0), 0)

    async function handleGeneratePreview() {
        if (!startDate || !endDate) {
            setError('Please select both start and end dates')
            return
        }

        setLoading(true)
        setError(null)

        try {
            let endpoint = ''
            switch (reportType) {
                case 'income':
                    endpoint = `${API_BASE_URL}/reports/income-statement?startDate=${startDate}&endDate=${endDate}`
                    break
                case 'balance':
                    endpoint = `${API_BASE_URL}/reports/balance-sheet?startDate=${startDate}&endDate=${endDate}`
                    break
                case 'cash':
                    endpoint = `${API_BASE_URL}/reports/cash-flow?startDate=${startDate}&endDate=${endDate}`
                    break
            }

            const response = await fetch(endpoint)
            if (!response.ok) {
                throw new Error('Failed to fetch report data')
            }

            const result = await response.json()

            // Update the appropriate data based on report type
            switch (reportType) {
                case 'income':
                    setIncomeData(result.data || [])
                    break
                case 'balance':
                    setBalanceData(result.data || [])
                    break
                case 'cash':
                    setCashFlowData(result.data || {
                        cashInflow: 0,
                        cashOutflow: 0,
                        netCashFlow: 0,
                    })
                    break
            }

            setGenerated(true)
        } catch (err) {
            console.error('Error generating report:', err)
            setError(err instanceof Error ? err.message : 'Failed to generate report')
        } finally {
            setLoading(false)
        }
    }

    async function handleDownload() {
        if (!generated) return

        setLoading(true)
        try {
            const dataToExport = reportType === 'income' ? incomeData :
                reportType === 'balance' ? balanceData :
                    cashFlowData

            generateReportFile({
                reportType,
                startDate,
                endDate,
                format,
                paperSize,
                reportName: reportName || `${reportType}-statement`,
                data: dataToExport
            })

            // Also notify the server about the generation (optional)
            await fetch(`${API_BASE_URL}/reports/generate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    reportType,
                    startDate,
                    endDate,
                    format,
                    paperSize,
                    reportName: reportName || `${reportType}-statement`,
                }),
            })

        } catch (err) {
            console.error('Error downloading report:', err)
            setError('Failed to download report file')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="page-surface" style={{ maxWidth: '1400px', margin: '0 auto' }}>
            <div className="content-wrapper">
                <div className="reports-module shadow-main p-4" style={{ backgroundColor: '#fff', borderRadius: '12px' }}>
                    <div className="mb-3">
                        <h5 className="mb-0 fw-bold">Reports</h5>
                        <small className="text-muted">
                            Generate financial statements and downloadable
                            reports
                        </small>
                    </div>

                    <div className="reports-main-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '24px' }}>
                        <div className="report-card left-card">
                            <div className="card-section">
                                <h6 className="section-title">
                                    Select Date Range
                                </h6>
                                <div className="date-row">
                                    <input
                                        type="date"
                                        className="form-control"
                                        value={startDate}
                                        onChange={(e) =>
                                            setStartDate(e.target.value)
                                        }
                                    />
                                    <span className="date-separator">to</span>
                                    <input
                                        type="date"
                                        className="form-control"
                                        value={endDate}
                                        onChange={(e) =>
                                            setEndDate(e.target.value)
                                        }
                                    />
                                </div>
                            </div>

                            <div className="section-divider" />

                            <div className="card-section">
                                <h6 className="section-title">Report Type</h6>
                                <div className="report-type-buttons">
                                    <button
                                        className={`btn ${reportType === 'income' ? 'btn-primary' : 'btn-outline-primary'}`}
                                        onClick={() => setReportType('income')}
                                    >
                                        Income Statement
                                    </button>
                                    <button
                                        className={`btn ${reportType === 'balance' ? 'btn-primary' : 'btn-outline-primary'}`}
                                        onClick={() => setReportType('balance')}
                                    >
                                        Balance Sheet
                                    </button>
                                    <button
                                        className={`btn ${reportType === 'cash' ? 'btn-primary' : 'btn-outline-primary'}`}
                                        onClick={() => setReportType('cash')}
                                    >
                                        Cash Flow Statement
                                    </button>
                                </div>
                            </div>

                            <div className="generate-preview-row mt-4">
                                <button
                                    className="btn btn-primary w-100"
                                    onClick={handleGeneratePreview}
                                    disabled={!startDate || !endDate || loading}
                                >
                                    {loading ? 'Generating...' : 'Generate Preview'}
                                </button>
                            </div>

                            {error && (
                                <div className="alert alert-danger mt-3" role="alert">
                                    {error}
                                </div>
                            )}

                            {generated && (
                                <>
                                    <div className="preview-divider" />

                                    <div className="preview-container">
                                        <span className="preview-title">
                                            Report Summary
                                        </span>

                                        <div className="report-preview" style={{
                                            padding: '20px',
                                            backgroundColor: '#fdfdfd',
                                            border: '1px solid #eef2ec',
                                            borderRadius: '8px',
                                            overflowX: 'auto',
                                            maxWidth: '100%'
                                        }}>
                                            {reportType === 'income' && (
                                                <>
                                                    <h6 className="fw-bold mb-2">
                                                        Income Statement
                                                    </h6>
                                                    <table className="table table-sm">
                                                        <thead className="table-header-green">
                                                            <tr>
                                                                <th>
                                                                    Description
                                                                </th>
                                                                <th className="text-end">
                                                                    Amount
                                                                </th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {incomeData.length ===
                                                                0 ? (
                                                                <tr>
                                                                    <td
                                                                        colSpan={
                                                                            2
                                                                        }
                                                                        className="text-center text-muted py-3"
                                                                    >
                                                                        No data
                                                                        found
                                                                        for
                                                                        selected
                                                                        date
                                                                        range
                                                                    </td>
                                                                </tr>
                                                            ) : (
                                                                incomeData.map(
                                                                    (e) => (
                                                                        <tr
                                                                            key={
                                                                                e.obr_id
                                                                            }
                                                                        >
                                                                            <td>
                                                                                {
                                                                                    e.description || e.purpose || e.particulars
                                                                                }
                                                                            </td>
                                                                            <td className="text-end fw-semibold">
                                                                                ₱{' '}
                                                                                {Number(e.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                                            </td>
                                                                        </tr>
                                                                    ),
                                                                )
                                                            )}
                                                        </tbody>
                                                        {incomeData.length > 0 && (
                                                            <tfoot>
                                                                <tr className="fw-bold bg-light">
                                                                    <td>Total Expenses</td>
                                                                    <td className="text-end text-primary">
                                                                        ₱{' '}
                                                                        {totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                                    </td>
                                                                </tr>
                                                            </tfoot>
                                                        )}
                                                    </table>
                                                </>
                                            )}

                                            {reportType === 'balance' && (
                                                <>
                                                    <h6 className="fw-bold mb-2">
                                                        Balance Sheet
                                                    </h6>
                                                    <table className="table table-sm">
                                                        <thead className="table-header-green">
                                                            <tr>
                                                                <th>Asset</th>
                                                                <th className="text-end">
                                                                    Book Value
                                                                </th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {balanceData.length ===
                                                                0 ? (
                                                                <tr>
                                                                    <td
                                                                        colSpan={
                                                                            2
                                                                        }
                                                                        className="text-center text-muted py-3"
                                                                    >
                                                                        No data
                                                                        found
                                                                        for
                                                                        selected
                                                                        date
                                                                        range
                                                                    </td>
                                                                </tr>
                                                            ) : (
                                                                balanceData.map(
                                                                    (a) => (
                                                                        <tr
                                                                            key={
                                                                                a.asset_id
                                                                            }
                                                                        >
                                                                            <td>
                                                                                {
                                                                                    a.name
                                                                                }
                                                                            </td>
                                                                            <td className="text-end fw-semibold">
                                                                                ₱{' '}
                                                                                {Number(a.book_value || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                                            </td>
                                                                        </tr>
                                                                    ),
                                                                )
                                                            )}
                                                        </tbody>
                                                        {balanceData.length > 0 && (
                                                            <tfoot>
                                                                <tr className="fw-bold bg-light">
                                                                    <td>Total Assets (Book Value)</td>
                                                                    <td className="text-end text-primary">
                                                                        ₱{' '}
                                                                        {totalAssets.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                                    </td>
                                                                </tr>
                                                            </tfoot>
                                                        )}
                                                    </table>
                                                </>
                                            )}

                                            {reportType === 'cash' && (
                                                <>
                                                    <h6 className="fw-bold mb-2">
                                                        Cash Flow Statement
                                                    </h6>

                                                    {incomeData.length === 0 &&
                                                        balanceData.length === 0 ? (
                                                        <div className="text-center text-muted py-3">
                                                            No data found for
                                                            selected date range
                                                        </div>
                                                    ) : (
                                                        <>
                                                            <div className="cash-row">
                                                                <span>
                                                                    Cash Inflow
                                                                </span>
                                                                <span>
                                                                    ₱{' '}
                                                                    {Number(cashFlowData.cashInflow || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                                </span>
                                                            </div>
                                                            <div className="cash-row">
                                                                <span>
                                                                    Cash Outflow
                                                                </span>
                                                                <span>
                                                                    ₱{' '}
                                                                    {Number(cashFlowData.cashOutflow || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                                </span>
                                                            </div>
                                                            <div className="cash-row fw-bold text-primary">
                                                                <span>
                                                                    Net Cash Flow
                                                                </span>
                                                                <span>
                                                                    ₱{' '}
                                                                    {Number(cashFlowData.netCashFlow || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                                </span>
                                                            </div>
                                                        </>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        <div className="report-card right-card">
                            <h6 className="section-title">Export Settings</h6>

                            <span className="block-title">Format</span>
                            <div className="format-options">
                                <button
                                    className={`btn btn-outline-primary ${format === 'pdf' ? 'active' : ''
                                        }`}
                                    onClick={() => setFormat('pdf')}
                                >
                                    PDF
                                </button>
                                <button
                                    className={`btn btn-outline-primary ${format === 'excel' ? 'active' : ''
                                        }`}
                                    onClick={() => setFormat('excel')}
                                >
                                    Excel
                                </button>
                            </div>

                            <span className="block-title mt-3">
                                Report Size
                            </span>
                            <select
                                className="form-select"
                                value={paperSize}
                                onChange={(e) => setPaperSize(e.target.value)}
                            >
                                <option value="A4">A4 (8.27 x 11.69 in)</option>
                                <option value="Letter">
                                    Letter (8.5 x 11 in)
                                </option>
                                <option value="Legal">
                                    Legal (8.5 x 14 in)
                                </option>
                                <option value="Long">Long (8.5 x 13 in)</option>
                            </select>

                            <span className="block-title mt-3">
                                Save Location
                            </span>
                            <input
                                type="text"
                                className="form-control"
                                value="C:\Users\test\Downloads"
                                readOnly
                            />

                            <span className="block-title mt-3">
                                Report Name
                            </span>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Enter Report Name"
                                value={reportName}
                                onChange={(e) => setReportName(e.target.value)}
                            />

                            <div className="export-download">
                                <button
                                    className="btn btn-primary"
                                    onClick={handleDownload}
                                    disabled={!generated || loading}
                                >
                                    {loading ? 'Downloading...' : 'Download File'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Content
