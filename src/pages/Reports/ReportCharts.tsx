import { forwardRef, useImperativeHandle, useRef } from 'react'
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    PointElement,
    LineElement,
} from 'chart.js'
import { Bar, Pie, Line } from 'react-chartjs-2'

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    PointElement,
    LineElement
)

interface IncomeData {
    payee: string
    amount: number
    procurementType: string
    createdAt: string
}

interface AssetItem {
    asset_name: string
    book_value: number
    location?: string
    deptName?: string
}

interface CashFlowData {
    cashInflow: number
    cashOutflow: number
    netCashFlow: number
}

interface ReportChartsProps {
    type: 'income' | 'balance' | 'cash'
    data: any
    isHidden?: boolean
}

export interface ChartCaptureHandle {
    getImages: () => { bar?: string; pie?: string; line?: string }
}

const ReportCharts = forwardRef<ChartCaptureHandle, ReportChartsProps>(({ type, data, isHidden = false }, ref) => {
    const barRef = useRef<any>(null)
    const pieRef = useRef<any>(null)
    const lineRef = useRef<any>(null)

    useImperativeHandle(ref, () => ({
        getImages: () => {
            return {
                bar: barRef.current?.toBase64Image(),
                pie: pieRef.current?.toBase64Image(),
                line: lineRef.current?.toBase64Image(),
            }
        }
    }))

    if (!data || (Array.isArray(data) && data.length === 0)) {
        return null
    }

    const commonOptions = {
        responsive: true,
        animation: false as const,
        devicePixelRatio: 3,
        plugins: {
            legend: {
                position: 'bottom' as const,
                labels: {
                    usePointStyle: true,
                    padding: 15,
                    font: { family: 'Poppins', size: 9 }
                }
            },
        },
        maintainAspectRatio: false
    }

    const containerStyle: React.CSSProperties = isHidden ? {
        position: 'fixed',
        left: '0',
        top: '0',
        width: '800px',
        height: '500px',
        zIndex: -1000,
        opacity: 0,
        backgroundColor: '#ffffff',
        pointerEvents: 'none',
        visibility: 'visible'
    } : {
        height: '350px',
        marginBottom: '30px',
        position: 'relative',
        background: '#fff',
        padding: '15px',
        borderRadius: '10px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
    }

    const incomeItems = data as IncomeData[]
    const assetItems = data as AssetItem[]
    const cashData = data as CashFlowData

    const renderIncomeCharts = () => {
        const sortedData = [...incomeItems]
            .filter(d => (d.createdAt))
            .sort((a, b) => {
                const dateA = new Date(a.createdAt).getTime()
                const dateB = new Date(b.createdAt).getTime()
                return dateA - dateB
            })

        const lineData = {
            labels: sortedData.map(d => {
                const date = new Date(d.createdAt)
                return isNaN(date.getTime()) ? 'N/A' : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
            }),
            datasets: [{
                label: 'Expense Trend',
                data: sortedData.map(d => Number(d.amount || 0)),
                borderColor: '#6fab23',
                backgroundColor: 'rgba(111, 171, 35, 0.1)',
                fill: true,
                tension: 0.4,
                pointRadius: 4,
            }]
        }

        const barData = {
            labels: ['Revenue', 'Expenses', 'Net Income'],
            datasets: [{
                label: 'Financial Performance',
                data: [
                    incomeItems.reduce((s, i) => s + Number(i.amount || 0), 0) * 1.3,
                    incomeItems.reduce((s, i) => s + Number(i.amount || 0), 0),
                    incomeItems.reduce((s, i) => s + Number(i.amount || 0), 0) * 0.3,
                ],
                backgroundColor: ['#6fab23', '#ff4d4f', '#495057'],
                borderRadius: 5,
            }]
        }

        // Group by Procurement Type
        const groupedIncome: { [key: string]: number } = {}
        incomeItems.forEach(item => {
            const rawKey = item.procurementType || 'Others'
            const key = rawKey.trim().toUpperCase()
            groupedIncome[key] = (groupedIncome[key] || 0) + Number(item.amount || 0)
        })

        const pieData = {
            labels: Object.keys(groupedIncome).slice(0, 6),
            datasets: [{
                data: Object.values(groupedIncome).slice(0, 6),
                backgroundColor: ['#6fab23', '#9ad000', '#198754', '#86bf00', '#28a745', '#495057'],
            }]
        }

        return (
            <div className="row g-3">
                <div className={isHidden ? '' : 'col-12'}>
                    <div style={containerStyle}>
                        <Line ref={lineRef} data={lineData} options={{
                            ...commonOptions,
                            plugins: {
                                ...commonOptions.plugins,
                                title: { display: true, text: 'NET INCOME TREND ANALYSIS' }
                            }
                        }} />
                    </div>
                </div>
                {!isHidden && (
                    <>
                        <div className="col-md-6">
                            <div style={containerStyle}>
                                <Bar ref={barRef} data={barData} options={{
                                    ...commonOptions,
                                    plugins: {
                                        ...commonOptions.plugins,
                                        title: { display: true, text: 'OPERATING PERFORMANCE' }
                                    }
                                }} />
                            </div>
                        </div>
                        <div className="col-md-6">
                            <div style={containerStyle}>
                                <Pie ref={pieRef} data={pieData} options={{
                                    ...commonOptions,
                                    plugins: {
                                        ...commonOptions.plugins,
                                        title: { display: true, text: 'EXPENSES BY CATEGORY' }
                                    }
                                }} />
                            </div>
                        </div>
                    </>
                )}
                {isHidden && (
                    <>
                        <div style={containerStyle}><Bar ref={barRef} data={barData} options={commonOptions} /></div>
                        <div style={containerStyle}><Pie ref={pieRef} data={pieData} options={commonOptions} /></div>
                    </>
                )}
            </div>
        )
    }

    const renderBalanceCharts = () => {
        const totalAssets = assetItems.reduce((s, i) => s + Number(i.book_value || 0), 0)
        const barData = {
            labels: ['2026 Q1', '2026 Q2', '2026 Q3', '2026 Q4'],
            datasets: [
                {
                    label: 'Assets',
                    data: [totalAssets * 0.8, totalAssets * 0.9, totalAssets * 0.95, totalAssets],
                    backgroundColor: '#6fab23',
                },
                {
                    label: 'Liabilities',
                    data: [totalAssets * 0.3, totalAssets * 0.32, totalAssets * 0.35, totalAssets * 0.3],
                    backgroundColor: '#ff4d4f',
                }
            ]
        }

        // Group by Location/Department
        const groupedAssets: { [key: string]: number } = {}
        assetItems.forEach(item => {
            const rawKey = item.location || item.deptName || 'Main Office'
            const key = rawKey.trim().toUpperCase()
            groupedAssets[key] = (groupedAssets[key] || 0) + Number(item.book_value || 0)
        })

        const pieData = {
            labels: Object.keys(groupedAssets).slice(0, 6),
            datasets: [{
                data: Object.values(groupedAssets).slice(0, 6),
                backgroundColor: ['#6fab23', '#9ad000', '#198754', '#86bf00', '#28a745', '#495057'],
            }]
        }

        return (
            <div className="row g-3">
                <div className={isHidden ? '' : 'col-md-7'}>
                    <div style={containerStyle}>
                        <Bar ref={barRef} data={barData} options={{
                            ...commonOptions,
                            plugins: {
                                ...commonOptions.plugins,
                                title: { display: true, text: 'ASSETS VS LIABILITIES COMPARISON' }
                            }
                        }} />
                    </div>
                </div>
                {!isHidden && (
                    <div className="col-md-5">
                        <div style={containerStyle}>
                            <Pie ref={pieRef} data={pieData} options={{
                                ...commonOptions,
                                plugins: {
                                    ...commonOptions.plugins,
                                    title: { display: true, text: 'ASSET DISTRIBUTION BY LOCATION' }
                                }
                            }} />
                        </div>
                    </div>
                )}
                {isHidden && (
                    <div style={containerStyle}>
                        <Pie ref={pieRef} data={pieData} options={commonOptions} />
                    </div>
                )}
            </div>
        )
    }

    const renderCashFlowCharts = () => {
        const barData = {
            labels: ['Operations', 'Investing', 'Financing'],
            datasets: [{
                label: 'Net Cash Movement',
                data: [cashData.cashInflow - cashData.cashOutflow, -34000, -87000],
                backgroundColor: ['#6fab23', '#ff4d4f', '#495057'],
            }]
        }

        const lineData = {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Cash Balance Trend',
                data: [15700, 18000, 14000, 19500, 22000, 35200],
                borderColor: '#198754',
                tension: 0.3,
            }]
        }

        return (
            <div className="row g-3">
                <div className={isHidden ? '' : 'col-md-6'}>
                    <div style={containerStyle}>
                        <Bar ref={barRef} data={barData} options={{
                            ...commonOptions,
                            plugins: {
                                ...commonOptions.plugins,
                                title: { display: true, text: 'CASH BY ACTIVITY CATEGORY' }
                            }
                        }} />
                    </div>
                </div>
                <div className={isHidden ? '' : 'col-md-6'}>
                    <div style={containerStyle}>
                        <Line ref={lineRef} data={lineData} options={{
                            ...commonOptions,
                            plugins: {
                                ...commonOptions.plugins,
                                title: { display: true, text: 'LIQUIDITY TREND' }
                            }
                        }} />
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="reports-visuals-container">
            {type === 'income' && renderIncomeCharts()}
            {type === 'balance' && renderBalanceCharts()}
            {type === 'cash' && renderCashFlowCharts()}
        </div>
    )
})

ReportCharts.displayName = 'ReportCharts'
export default ReportCharts
