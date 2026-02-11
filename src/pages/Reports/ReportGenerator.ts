import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'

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


interface GenerateReportParams {
    reportType: 'income' | 'balance' | 'cash'
    startDate: string
    endDate: string
    format: 'pdf' | 'excel' | 'csv'
    paperSize: string
    reportName: string
    data: any
}

export const generateReportFile = (params: GenerateReportParams) => {
    const { reportType, startDate, endDate, format, paperSize, reportName, data } = params
    const filename = reportName || `${reportType}-statement-${new Date().getTime()}`

    if (format === 'pdf') {
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: paperSize.toLowerCase() === 'legal' ? 'legal' : 'a4'
        })

        const pageWidth = doc.internal.pageSize.width

        // Header
        doc.setFontSize(14)
        doc.setFont('helvetica', 'bold')
        const title = reportType === 'income' ? 'INCOME STATEMENT' :
            reportType === 'balance' ? 'BALANCE SHEET' :
                'CASH FLOW STATEMENT'
        doc.text(title, pageWidth / 2, 20, { align: 'center' })

        doc.setFontSize(10)
        doc.setFont('helvetica', 'normal')
        doc.text(`Period: ${startDate} to ${endDate}`, pageWidth / 2, 26, { align: 'center' })
        doc.text(`Generated on: ${new Date().toLocaleString()}`, pageWidth / 2, 31, { align: 'center' })

        let yPos = 40

        if (reportType === 'income') {
            const tableRows = data.map((item: BudgetItem) => [
                item.description || item.purpose || item.particulars || '-',
                item.code || '-',
                `PHP ${item.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}`
            ])

            const total = data.reduce((sum: number, item: BudgetItem) => sum + Number(item.amount || 0), 0)

            autoTable(doc, {
                startY: yPos,
                head: [['Description', 'Code', 'Amount']],
                body: tableRows,
                foot: [['TOTAL EXPENSES', '', `PHP ${total.toLocaleString(undefined, { minimumFractionDigits: 2 })}`]],
                theme: 'grid',
                headStyles: { fillColor: [40, 167, 69] },
                footStyles: { fillColor: [240, 240, 240], textColor: [0, 0, 0], fontStyle: 'bold' }
            })
        } else if (reportType === 'balance') {
            const tableRows = data.map((item: AssetItem) => [
                item.name,
                `PHP ${item.acquisition_cost.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
                `PHP ${item.accumulated_depreciation.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
                `PHP ${item.book_value.toLocaleString(undefined, { minimumFractionDigits: 2 })}`
            ])

            const total = data.reduce((sum: number, item: AssetItem) => sum + Number(item.book_value || 0), 0)

            autoTable(doc, {
                startY: yPos,
                head: [['Asset Name', 'Acquisition Cost', 'Accumulated Dep.', 'Book Value']],
                body: tableRows,
                foot: [['TOTAL ASSETS', '', '', `PHP ${total.toLocaleString(undefined, { minimumFractionDigits: 2 })}`]],
                theme: 'grid',
                headStyles: { fillColor: [40, 167, 69] },
                footStyles: { fillColor: [240, 240, 240], textColor: [0, 0, 0], fontStyle: 'bold' }
            })
        } else if (reportType === 'cash') {
            const tableRows = [
                ['Total Cash Inflow', `PHP ${data.cashInflow.toLocaleString(undefined, { minimumFractionDigits: 2 })}`],
                ['Total Cash Outflow', `PHP ${data.cashOutflow.toLocaleString(undefined, { minimumFractionDigits: 2 })}`],
                ['NET CASH FLOW', `PHP ${data.netCashFlow.toLocaleString(undefined, { minimumFractionDigits: 2 })}`]
            ]

            autoTable(doc, {
                startY: yPos,
                head: [['Category', 'Amount']],
                body: tableRows,
                theme: 'grid',
                headStyles: { fillColor: [40, 167, 69] },
                bodyStyles: { fontStyle: 'bold' }
            })
        }

        doc.save(`${filename}.pdf`)
    } else {
        // Excel or CSV
        let worksheet;
        if (reportType === 'income') {
            const excelData = data.map((item: BudgetItem) => ({
                Description: item.description || item.purpose || item.particulars,
                Code: item.code,
                Amount: item.amount,
                Date: item.date
            }))
            worksheet = XLSX.utils.json_to_sheet(excelData)
        } else if (reportType === 'balance') {
            const excelData = data.map((item: AssetItem) => ({
                'Asset Name': item.name,
                'Acquisition Cost': item.acquisition_cost,
                'Accumulated Depreciation': item.accumulated_depreciation,
                'Book Value': item.book_value,
                'Acquisition Date': item.acquisition_date
            }))
            worksheet = XLSX.utils.json_to_sheet(excelData)
        } else {
            const excelData = [
                { Category: 'Cash Inflow', Amount: data.cashInflow },
                { Category: 'Cash Outflow', Amount: data.cashOutflow },
                { Category: 'Net Cash Flow', Amount: data.netCashFlow }
            ]
            worksheet = XLSX.utils.json_to_sheet(excelData)
        }

        const workbook = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Report')

        if (format === 'csv') {
            XLSX.writeFile(workbook, `${filename}.csv`, { bookType: 'csv' })
        } else {
            XLSX.writeFile(workbook, `${filename}.xlsx`, { bookType: 'xlsx' })
        }
    }
}
