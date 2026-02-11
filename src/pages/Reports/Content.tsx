import { useState } from 'react'
import SuccessModal from '../../components/SuccessModal'

type BudgetItem = {
    id: number
    ref: string
    date: string
    code: string
    description: string
    amount: number
}

type AssetItem = {
    id: number
    assetId: string
    name: string
    acquisitionDate: string
    acquisitionCost: number
    usefulLife: number
    salvageValue: number
}

const today = new Date().toISOString().split('T')[0]

const expenses: BudgetItem[] = [
    {
        id: 1,
        ref: 'ALLT-000001',
        date: '2025-08-07',
        code: '5-02-03',
        description: 'Office Supplies',
        amount: 1000,
    },
    {
        id: 2,
        ref: 'ALLT-000002',
        date: '2025-08-07',
        code: '5-02-04',
        description: 'Maintenance Supplies',
        amount: 500,
    },
    {
        id: 3,
        ref: 'ALLT-000003',
        date: '2025-08-07',
        code: '5-02-05',
        description: 'General Items',
        amount: 700,
    },
    {
        id: 4,
        ref: 'ALLT-000004',
        date: '2025-08-07',
        code: '5-02-06',
        description: 'Office Supplies',
        amount: 1100,
    },
    {
        id: 5,
        ref: 'ALLT-000005',
        date: '2025-08-07',
        code: '5-02-07',
        description: 'Stationery Items',
        amount: 1200,
    },
    {
        id: 6,
        ref: 'ALLT-000006',
        date: today,
        code: '5-02-08',
        description: 'Cleaning Materials',
        amount: 900,
    },
    {
        id: 7,
        ref: 'ALLT-000007',
        date: today,
        code: '5-02-09',
        description: 'IT Accessories',
        amount: 1500,
    },
    {
        id: 8,
        ref: 'ALLT-000008',
        date: today,
        code: '5-02-10',
        description: 'Office Furniture Repair',
        amount: 1800,
    },
    {
        id: 9,
        ref: 'ALLT-000009',
        date: today,
        code: '5-02-11',
        description: 'Paper Supplies',
        amount: 650,
    },
    {
        id: 10,
        ref: 'ALLT-000010',
        date: today,
        code: '5-02-12',
        description: 'Ink Cartridges',
        amount: 2200,
    },
]

const assets: AssetItem[] = [
    {
        id: 1,
        assetId: 'ASSET-001',
        name: 'Desktop Computer',
        acquisitionDate: '2026-02-02',
        acquisitionCost: 45000,
        usefulLife: 4,
        salvageValue: 5000,
    },
    {
        id: 2,
        assetId: 'ASSET-002',
        name: 'Aircon',
        acquisitionDate: '2026-02-03',
        acquisitionCost: 60000,
        usefulLife: 8,
        salvageValue: 8000,
    },
    {
        id: 3,
        assetId: 'ASSET-003',
        name: 'Printer',
        acquisitionDate: '2026-02-04',
        acquisitionCost: 32000,
        usefulLife: 5,
        salvageValue: 3000,
    },
    {
        id: 4,
        assetId: 'ASSET-004',
        name: 'Laptop',
        acquisitionDate: today,
        acquisitionCost: 55000,
        usefulLife: 4,
        salvageValue: 6000,
    },
    {
        id: 5,
        assetId: 'ASSET-005',
        name: 'Projector',
        acquisitionDate: today,
        acquisitionCost: 40000,
        usefulLife: 6,
        salvageValue: 4000,
    },
    {
        id: 6,
        assetId: 'ASSET-006',
        name: 'Filing Cabinet',
        acquisitionDate: today,
        acquisitionCost: 15000,
        usefulLife: 10,
        salvageValue: 2000,
    },
    {
        id: 7,
        assetId: 'ASSET-007',
        name: 'Office Chairs',
        acquisitionDate: today,
        acquisitionCost: 20000,
        usefulLife: 7,
        salvageValue: 2500,
    },
]

function Content() {
    const [reportType, setReportType] = useState<'income' | 'balance' | 'cash'>('income',)
    const [generated, setGenerated] = useState(false)
    const [showDownloadModal, setShowDownloadModal] = useState(false)

    const [startDate, setStartDate] = useState('')
    const [endDate, setEndDate] = useState('')

    const [format, setFormat] = useState<'pdf' | 'word'>('pdf')
    const [paperSize, setPaperSize] = useState('A4')
    const [reportName, setReportName] = useState('')

    const filteredExpenses = expenses.filter((e) => {
        if (!startDate || !endDate) return true
        const d = new Date(e.date)
        return d >= new Date(startDate) && d <= new Date(endDate)
    })

    const filteredAssets = assets.filter((a) => {
        if (!startDate || !endDate) return true
        const d = new Date(a.acquisitionDate)
        return d >= new Date(startDate) && d <= new Date(endDate)
    })

    const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0)

    function computeDep(asset: AssetItem) {
        const depAmount = asset.acquisitionCost - asset.salvageValue
        const annual = depAmount / asset.usefulLife
        const years =
            new Date().getFullYear() -
            new Date(asset.acquisitionDate).getFullYear()
        const accumulated = Math.min(annual * years, depAmount)
        const bookValue = asset.acquisitionCost - accumulated
        return { annual, accumulated, bookValue }
    }

    const totalAssets = filteredAssets.reduce((sum, a) => {
        const dep = computeDep(a)
        return sum + dep.bookValue
    }, 0)

    const cashOutflow = totalExpenses
    const cashInflow = totalAssets * 0.2

    function handleGeneratePreview() {
        setGenerated(true)
    }

    function handleDownload() {
        setShowDownloadModal(true)
    }

    return (
        <div className="page-surface">
            <div className="content-wrapper">
                <div className="reports-module shadow-main p-4">
                    <div className="mb-3">
                        <h5 className="mb-0 fw-bold">Reports</h5>
                        <small className="text-muted">
                            Generate financial statements and downloadable
                            reports
                        </small>
                    </div>

                    <div className="reports-main-grid">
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

                            <div className="generate-preview-row">
                                <button
                                    className="btn btn-primary btn-sm"
                                    onClick={handleGeneratePreview}
                                    disabled={!startDate || !endDate}
                                >
                                    Generate Report
                                </button>
                            </div>

                            {generated && (
                                <>
                                    <div className="preview-divider" />

                                    <div className="preview-container">
                                        <span className="preview-title">
                                            Report Summary
                                        </span>

                                        <div className="report-preview shadow">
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
                                                            {filteredExpenses.length ===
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
                                                                filteredExpenses.map(
                                                                    (e) => (
                                                                        <tr
                                                                            key={
                                                                                e.id
                                                                            }
                                                                        >
                                                                            <td>
                                                                                {
                                                                                    e.description
                                                                                }
                                                                            </td>
                                                                            <td className="text-end">
                                                                                ₱{' '}
                                                                                {e.amount.toLocaleString()}
                                                                            </td>
                                                                        </tr>
                                                                    ),
                                                                )
                                                            )}
                                                        </tbody>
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
                                                            {filteredAssets.length ===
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
                                                                filteredAssets.map(
                                                                    (a) => {
                                                                        const dep =
                                                                            computeDep(
                                                                                a,
                                                                            )
                                                                        return (
                                                                            <tr
                                                                                key={
                                                                                    a.id
                                                                                }
                                                                            >
                                                                                <td>
                                                                                    {
                                                                                        a.name
                                                                                    }
                                                                                </td>
                                                                                <td className="text-end">
                                                                                    ₱{' '}
                                                                                    {dep.bookValue.toLocaleString()}
                                                                                </td>
                                                                            </tr>
                                                                        )
                                                                    },
                                                                )
                                                            )}
                                                        </tbody>
                                                    </table>
                                                </>
                                            )}

                                            {reportType === 'cash' && (
                                                <>
                                                    <h6 className="fw-bold mb-2">
                                                        Cash Flow Statement
                                                    </h6>

                                                    {filteredExpenses.length ===
                                                        0 &&
                                                        filteredAssets.length ===
                                                        0 ? (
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
                                                                    {cashInflow.toLocaleString()}
                                                                </span>
                                                            </div>
                                                            <div className="cash-row">
                                                                <span>
                                                                    Cash Outflow
                                                                </span>
                                                                <span>
                                                                    ₱{' '}
                                                                    {cashOutflow.toLocaleString()}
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
                            <div className="format-buttons">
                                <button
                                    className={`btn ${format === 'pdf' ? 'btn-primary' : 'btn-outline-primary'}`}
                                    onClick={() => setFormat('pdf')}
                                >
                                    PDF
                                </button>

                                <button
                                    className={`btn ${format === 'word' ? 'btn-primary' : 'btn-outline-primary'}`}
                                    onClick={() => setFormat('word')}
                                >
                                    Word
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
                                value={'C:\\Users\\test\\Downloads'}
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
                                    disabled={!generated}
                                >
                                    Download File
                                </button>
                            </div>
                        </div>
                    </div>
                    <SuccessModal
                        isOpen={showDownloadModal}
                        onClose={() => setShowDownloadModal(false)}
                        title="Download Started"
                        message={`Preparing ${reportName || 'Financial Report'} in ${format.toUpperCase()} format (${paperSize}).`}
                    />
                </div>
            </div>
        </div>

    )
}

export default Content
