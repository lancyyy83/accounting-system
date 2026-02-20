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
    reportType: 'income' | 'balance' | 'cash' | 'ledger'
    startDate: string
    endDate: string
    format: 'pdf' | 'excel' | 'csv'
    paperSize: string
    reportName: string
    data: any
    currency?: string
    conversionFactor?: number
    tableCurrencies?: Record<string, string>
    exchangeRates?: Record<string, number>
    preparedBy?: string
    preparedByRole?: string
    chiefAccountant?: string
}

export const generateReportFile = (params: GenerateReportParams) => {
    const { reportType, startDate, endDate, format, paperSize, reportName, data, currency = 'PHP', conversionFactor = 1, tableCurrencies = {}, exchangeRates = {}, preparedBy, preparedByRole, chiefAccountant } = params
    const filename = reportName || `${reportType}-statement-${new Date().getTime()}`

    if (format === 'pdf') {
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: paperSize.toLowerCase() === 'legal' ? 'legal' : 'a4',
        })

        const pageWidth = doc.internal.pageSize.width
        const pageHeight = doc.internal.pageSize.height
        const marginLeft = 20
        const marginRight = 20

        doc.setFont('helvetica', 'normal')
        doc.setFontSize(10)
        doc.text('Republic of the Philippines', pageWidth / 2, 15, { align: 'center' })

        doc.setFont('helvetica', 'bold')
        doc.setFontSize(11)
        doc.text('ACCOUNTING AND FINANCIAL OFFICE', pageWidth / 2, 20, { align: 'center' })

        doc.setFont('helvetica', 'normal')
        doc.setFontSize(9)
        doc.text('Budget Monitoring & Expense Tracking System', pageWidth / 2, 24, { align: 'center' })

        doc.setDrawColor(100, 100, 100)
        doc.setLineWidth(0.5)
        doc.line(marginLeft, 28, pageWidth - marginRight, 28)

        doc.setFontSize(14)
        doc.setFont('helvetica', 'bold')
        doc.setTextColor(40, 40, 40)
        const title = reportType === 'income' ? 'STATEMENT OF INCOME AND EXPENSES' : reportType === 'balance' ? 'STATEMENT OF FINANCIAL POSITION (BALANCE SHEET)' : reportType === 'ledger' ? 'GENERAL LEDGER REPORT' : 'STATEMENT OF CASH FLOWS'
        doc.text(title, pageWidth / 2, 38, { align: 'center' })

        doc.setFontSize(10)
        doc.setFont('helvetica', 'normal')
        doc.setTextColor(100, 100, 100)
        doc.text(`For the period: ${new Date(startDate).toLocaleDateString()} to ${new Date(endDate).toLocaleDateString()}`, pageWidth / 2, 44, { align: 'center' })
        
        // Check if there are multiple different currencies
        const uniqueCurrencies = new Set(Object.values(tableCurrencies))
        const isMixedCurrency = uniqueCurrencies.size > 1 || (uniqueCurrencies.size === 1 && !uniqueCurrencies.has(currency))
        const displayCurrency = isMixedCurrency ? 'Mixed Currencies' : currency
        const hasNonPHPCurrency = currency !== 'PHP' || isMixedCurrency
        
        if (reportType === 'ledger' && hasNonPHPCurrency) {
            doc.setFontSize(9)
            doc.setTextColor(111, 171, 35)
            doc.text(isMixedCurrency ? 'Mixed Currencies' : `Currency: ${currency}`, pageWidth / 2, 49, { align: 'center' })
        }

        doc.setFontSize(8)
        doc.setTextColor(100, 100, 100)
        const hasMultiCurrency = reportType === 'ledger' && hasNonPHPCurrency
        doc.text(`Report ID: ${filename.toUpperCase()}`, marginLeft, hasMultiCurrency ? 55 : 50)
        doc.text(`Run Date: ${new Date().toLocaleString()}`, pageWidth - marginRight, hasMultiCurrency ? 55 : 50, { align: 'right' })

        let yPos = hasMultiCurrency ? 67 : 62

        if (reportType === 'income') {
            const tableRows = data.map((item: BudgetItem) => [item.description || item.purpose || item.particulars || '-', item.code || '-', item.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })])

            const total = data.reduce((sum: number, item: BudgetItem) => sum + Number(item.amount || 0), 0)

            autoTable(doc, {
                startY: yPos,
                head: [['PARTICULARS / DESCRIPTION', 'UACS CODE', 'AMOUNT (PHP)']],
                body: tableRows,
                foot: [['TOTAL EXPENDITURES', '', total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })]],
                theme: 'striped',
                headStyles: {
                    fillColor: [111, 171, 35],
                    textColor: [255, 255, 255],
                    fontStyle: 'bold',
                    halign: 'center',
                },
                columnStyles: {
                    0: { cellWidth: 'auto' },
                    1: { cellWidth: 40, halign: 'center' },
                    2: { cellWidth: 45, halign: 'right' },
                },
                footStyles: {
                    fillColor: [238, 242, 236],
                    textColor: [111, 171, 35],
                    fontStyle: 'bold',
                    halign: 'right',
                },
                margin: { left: marginLeft, right: marginRight },
            })
        } else if (reportType === 'balance') {
            const tableRows = data.map((item: AssetItem) => [item.name, item.acquisition_cost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }), item.accumulated_depreciation.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }), item.book_value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })])

            const total = data.reduce((sum: number, item: AssetItem) => sum + Number(item.book_value || 0), 0)

            autoTable(doc, {
                startY: yPos,
                head: [['ASSET NAME / DESCRIPTION', 'ACQ. COST', 'ACCUM. DEP.', 'BOOK VALUE']],
                body: tableRows,
                foot: [['TOTAL ASSETS', '', '', total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })]],
                theme: 'striped',
                headStyles: {
                    fillColor: [111, 171, 35],
                    textColor: [255, 255, 255],
                    fontStyle: 'bold',
                    halign: 'center',
                },
                columnStyles: {
                    0: { cellWidth: 'auto' },
                    1: { cellWidth: 35, halign: 'right' },
                    2: { cellWidth: 35, halign: 'right' },
                    3: { cellWidth: 35, halign: 'right' },
                },
                footStyles: {
                    fillColor: [238, 242, 236],
                    textColor: [111, 171, 35],
                    fontStyle: 'bold',
                },
                margin: { left: marginLeft, right: marginRight },
            })
        } else if (reportType === 'cash') {
            const tableRows = [
                ['CASH INFLOWS (Budget Allocations)', data.cashInflow.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })],
                ['CASH OUTFLOWS (Obligations/Expenses)', `(${data.cashOutflow.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })})`],
                ['NET INCREASE/(DECREASE) IN CASH', data.netCashFlow.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })],
            ]

            autoTable(doc, {
                startY: yPos,
                head: [['DESCRIPTION OF CASH FLOWS', 'AMOUNT (PHP)']],
                body: tableRows,
                theme: 'grid',
                headStyles: { fillColor: [111, 171, 35], textColor: [255, 255, 255], fontStyle: 'bold' },
                columnStyles: {
                    0: { cellWidth: 'auto' },
                    1: { cellWidth: 60, halign: 'right' },
                },
                bodyStyles: { fontStyle: 'bold' },
                margin: { left: marginLeft, right: marginRight },
            })
        } else if (reportType === 'ledger') {
            const accounts = Array.from(new Set(data.map((item: any) => item.uacs_code)))

            accounts.forEach((code, index) => {
                const accountEntries = data.filter((e: any) => e.uacs_code === code)
                const accountName = accountEntries[0]?.account_name
                
                // Use table-specific currency if set, otherwise use global currency
                const tableCurrency = tableCurrencies[code] || currency
                const tableFactor = exchangeRates[tableCurrency] || conversionFactor

                if (index > 0) {
                    yPos = (doc as any).lastAutoTable.finalY + 12
                    if (yPos > pageHeight - 20) {
                        doc.addPage()
                        yPos = 20
                    }
                }

                doc.setFontSize(10)
                doc.setFont('helvetica', 'bold')
                doc.setTextColor(0, 0, 0)
                const accountDisplay = accountName ? `${code} - ${accountName}` : code
                doc.text(`ACCOUNT: ${accountDisplay}`, marginLeft, yPos - 3)

                const tableRows = accountEntries.map((entry: any) => [
                    new Date(entry.jev_date).toLocaleDateString(),
                    entry.jev_id,
                    entry.payee,
                    ((parseFloat(entry.debit) || 0) * tableFactor).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
                    ((parseFloat(entry.credit) || 0) * tableFactor).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
                    entry.credit_status ? 'PAID' : parseFloat(entry.credit) > 0 ? 'UNPAID' : '-'
                ])

                const totalDebit = accountEntries.reduce((sum: number, e: any) => sum + (parseFloat(e.debit) || 0), 0) * tableFactor
                const totalCredit = accountEntries.reduce((sum: number, e: any) => sum + (parseFloat(e.credit) || 0), 0) * tableFactor

                autoTable(doc, {
                    startY: yPos,
                    head: [[`DATE`, `REF`, `PARTICULARS`, `DEBIT (${tableCurrency})`, `CREDIT (${tableCurrency})`, `STATUS`]],
                    body: tableRows,
                    foot: [['TOTAL', '', '', totalDebit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }), totalCredit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }), '']],
                    theme: 'grid',
                    headStyles: { fillColor: [111, 171, 35], textColor: [255, 255, 255], fontStyle: 'bold', halign: 'center' },
                    columnStyles: {
                        0: { cellWidth: 25 },
                        1: { cellWidth: 30 },
                        2: { cellWidth: 'auto' },
                        3: { cellWidth: 30, halign: 'right' },
                        4: { cellWidth: 30, halign: 'right' },
                        5: { cellWidth: 20, halign: 'center' },
                    },
                    footStyles: { fillColor: [245, 245, 245], textColor: [0, 0, 0], fontStyle: 'bold', halign: 'right' },
                    margin: { left: marginLeft, right: marginRight },
                })

                yPos = (doc as any).lastAutoTable.finalY + 15
            })
        }

        const finalY = (doc as any).lastAutoTable.finalY + 25

        if (finalY > pageHeight - 40) {
            doc.addPage()
            yPos = 30
        } else {
            yPos = finalY
        }

        doc.setFontSize(9)
        doc.setFont('helvetica', 'normal')
        doc.setTextColor(0, 0, 0)

        doc.text('Prepared By:', marginLeft, yPos)
        doc.line(marginLeft, yPos + 15, marginLeft + 60, yPos + 15)
        doc.setFont('helvetica', 'bold')
        doc.text(preparedBy || 'SYSTEM GENERATED', marginLeft, yPos + 20)
        doc.setFont('helvetica', 'normal')
        doc.text(preparedByRole || (preparedBy ? 'Report Generator' : 'System Administrator'), marginLeft, yPos + 24)

        const rightColX = pageWidth - marginRight - 60
        doc.text('Certified Correct:', rightColX, yPos)
        doc.line(rightColX, yPos + 15, pageWidth - marginRight, yPos + 15)
        doc.setFont('helvetica', 'bold')
        doc.text(chiefAccountant || 'CHIEF ACCOUNTANT', rightColX, yPos + 20)
        doc.setFont('helvetica', 'normal')
        doc.text('Chief Accountant', rightColX, yPos + 24)

        doc.setFontSize(7)
        doc.setTextColor(150, 150, 150)
        doc.text('This is a computer-generated document. No signature is required for electronic verification.', pageWidth / 2, pageHeight - 10, { align: 'center' })

        doc.save(`${filename}.pdf`)
    } else {
        let worksheet
        if (reportType === 'income') {
            const excelData = data.map((item: BudgetItem) => ({
                Description: item.description || item.purpose || item.particulars,
                'UACS Code': item.code,
                'Amount (PHP)': item.amount,
                Date: item.date,
            }))
            worksheet = XLSX.utils.json_to_sheet(excelData)
        } else if (reportType === 'balance') {
            const excelData = data.map((item: AssetItem) => ({
                'Asset Name': item.name,
                'Acquisition Cost': item.acquisition_cost,
                'Accumulated Depreciation': item.accumulated_depreciation,
                'Book Value': item.book_value,
                'Acquisition Date': item.acquisition_date,
            }))
            worksheet = XLSX.utils.json_to_sheet(excelData)
        } else if (reportType === 'ledger') {
            const excelData = data.map((item: any) => ({
                Date: new Date(item.jev_date).toLocaleDateString(),
                Reference: item.jev_id,
                'UACS Code': item.uacs_code,
                'Account Name': item.account_name,
                Payee: item.payee,
                [`Debit (${currency})`]: (parseFloat(item.debit) || 0) * conversionFactor,
                [`Credit (${currency})`]: (parseFloat(item.credit) || 0) * conversionFactor,
                Status: item.credit_status ? 'PAID' : parseFloat(item.credit) > 0 ? 'UNPAID' : '-',
            }))
            worksheet = XLSX.utils.json_to_sheet(excelData)
        } else {
            const excelData = [
                { Category: 'Cash Inflow', Amount: data.cashInflow },
                { Category: 'Cash Outflow', Amount: data.cashOutflow },
                { Category: 'Net Cash Flow', Amount: data.netCashFlow },
            ]
            worksheet = XLSX.utils.json_to_sheet(excelData)
        }

        const workbook = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Financial Report')

        if (format === 'csv') {
            XLSX.writeFile(workbook, `${filename}.csv`, { bookType: 'csv' })
        } else {
            XLSX.writeFile(workbook, `${filename}.xlsx`, { bookType: 'xlsx' })
        }
    }
}
