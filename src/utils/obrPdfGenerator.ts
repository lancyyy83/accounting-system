import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

interface ObrLineItem {
    id: number
    particulars: string
    uacsCode: string
    quantity?: number
    amount: number
}

interface ObrData {
    obrId: string
    date: string
    payee: string
    address: string
    fundName: string
    regionName: string
    branchName: string
    departmentName: string
    fundClusterCode: string
    mfoPayCode: string
    procurementType: string
    purpose: string
    lineItems: ObrLineItem[]
    totalAmount: number
    signatories?: {
        requestingHead?: string
        budgetOfficer?: string
        accountant?: string
    }
}

export const generateObrPdf = (data: ObrData) => {
    const doc = new jsPDF()
    const pageWidth = doc.internal.pageSize.width
    const marginLeft = 15
    const marginRight = 15
    const contentWidth = pageWidth - marginLeft - marginRight

    // Header
    let headerY = 15

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    doc.text('Republic of the Philippines', pageWidth / 2, headerY, { align: 'center' })
    headerY += 5

    doc.text('[Agency/Entity Name]', pageWidth / 2, headerY, { align: 'center' })
    headerY += 5

    doc.setFont('helvetica', 'bold')
    doc.text(data.departmentName || '[Office Name]', pageWidth / 2, headerY, { align: 'center' })
    headerY += 5

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    const regionBranch = [data.regionName, data.branchName].filter(Boolean).join('  |  ')
    if (regionBranch) {
        doc.text(regionBranch, pageWidth / 2, headerY, { align: 'center' })
        headerY += 8
    }

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12)
    doc.text('OBLIGATION REQUEST', pageWidth / 2, headerY, { align: 'center' })

    // OBR Number and Date
    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    let yPos = headerY + 5

    doc.text(`OBR No.: ${data.obrId || '_________________'}`, marginLeft, yPos)
    doc.text(`Date: ${data.date || '_________________'}`, pageWidth - marginRight - 60, yPos)

    yPos += 10

    // Payee Information Box
    doc.setDrawColor(0)
    doc.setLineWidth(0.3)
    doc.rect(marginLeft, yPos, contentWidth, 20)

    yPos += 5
    doc.setFont('helvetica', 'bold')
    doc.text('Payee:', marginLeft + 3, yPos)
    doc.setFont('helvetica', 'normal')
    doc.text(data.payee || '', marginLeft + 20, yPos)

    yPos += 5
    doc.setFont('helvetica', 'bold')
    doc.text('Address:', marginLeft + 3, yPos)
    doc.setFont('helvetica', 'normal')
    const addressText = doc.splitTextToSize(data.address || '', contentWidth - 25)
    doc.text(addressText, marginLeft + 20, yPos)

    yPos += 15

    // Classification Details
    doc.setFont('helvetica', 'bold')
    doc.text('Fund Cluster:', marginLeft, yPos)
    doc.setFont('helvetica', 'normal')
    doc.text(data.fundClusterCode || '', marginLeft + 30, yPos)

    doc.setFont('helvetica', 'bold')
    doc.text('Fund:', pageWidth / 2, yPos)
    doc.setFont('helvetica', 'normal')
    doc.text(data.fundName || '', pageWidth / 2 + 15, yPos)

    yPos += 5
    doc.setFont('helvetica', 'bold')
    doc.text('Department:', marginLeft, yPos)
    doc.setFont('helvetica', 'normal')
    doc.text(data.departmentName || '', marginLeft + 30, yPos)

    doc.setFont('helvetica', 'bold')
    doc.text('Branch:', pageWidth / 2, yPos)
    doc.setFont('helvetica', 'normal')
    doc.text(data.branchName || '', pageWidth / 2 + 15, yPos)

    yPos += 5
    doc.setFont('helvetica', 'bold')
    doc.text('MFO/PAP Code:', marginLeft, yPos)
    doc.setFont('helvetica', 'normal')
    doc.text(data.mfoPayCode || '', marginLeft + 35, yPos)

    doc.setFont('helvetica', 'bold')
    doc.text('Type:', pageWidth / 2, yPos)
    doc.setFont('helvetica', 'normal')
    doc.text(data.procurementType || '', pageWidth / 2 + 15, yPos)

    yPos += 8

    // Purpose
    doc.setFont('helvetica', 'bold')
    doc.text('Purpose:', marginLeft, yPos)
    doc.setFont('helvetica', 'normal')
    const purposeText = doc.splitTextToSize(data.purpose || '', contentWidth - 25)
    doc.text(purposeText, marginLeft + 20, yPos)

    yPos += purposeText.length * 5 + 5

    // Particulars Table
    const tableColumns = data.lineItems.some((item) => item.quantity !== undefined) ? ['No.', 'Particulars', 'UACS Code', 'Quantity', 'Amount (PHP)'] : ['No.', 'Particulars', 'UACS Code', 'Amount (PHP)']

    const tableRows = data.lineItems.map((item, index) => {
        const row = [(index + 1).toString(), item.particulars || '', item.uacsCode || '']

        if (data.lineItems.some((i) => i.quantity !== undefined)) {
            row.push(item.quantity?.toString() || '')
        }

        row.push(item.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }))

        return row
    })

    autoTable(doc, {
        startY: yPos,
        head: [tableColumns],
        body: tableRows,
        theme: 'grid',
        headStyles: {
            fillColor: [240, 240, 240],
            textColor: [0, 0, 0],
            fontStyle: 'bold',
            lineWidth: 0.3,
            lineColor: [0, 0, 0],
        },
        bodyStyles: {
            lineWidth: 0.3,
            lineColor: [0, 0, 0],
        },
        columnStyles: {
            0: { cellWidth: 12, halign: 'center' },
            1: { cellWidth: data.lineItems.some((i) => i.quantity !== undefined) ? 65 : 85 },
            2: { cellWidth: 35 },
            3: { cellWidth: data.lineItems.some((i) => i.quantity !== undefined) ? 20 : 35, halign: 'right' },
            4: { cellWidth: 35, halign: 'right' },
        },
        margin: { left: marginLeft, right: marginRight },
        styles: {
            fontSize: 8,
            cellPadding: 3,
        },
    })

    // Total Amount
    const finalY = (doc as any).lastAutoTable.finalY
    yPos = finalY + 5

    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    const totalText = `TOTAL AMOUNT: PHP ${data.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    doc.text(totalText, pageWidth - marginRight, yPos + 5, { align: 'right' })

    yPos += 20

    // Certification Section
    doc.setFontSize(8)
    doc.setFont('helvetica', 'normal')
    const certText = 'I hereby certify that the above obligation is necessary, lawful, and incurred under my direct supervision.'
    const certLines = doc.splitTextToSize(certText, pageWidth - marginLeft - pageWidth / 2 - 10)
    doc.text(certLines, marginLeft, yPos)
    yPos += certLines.length * 4

    yPos += 15
    doc.line(marginLeft, yPos, marginLeft + 60, yPos)
    yPos += 4
    doc.setFont('helvetica', 'bold')
    doc.text(data.signatories?.requestingHead || '_______________________', marginLeft, yPos)
    yPos += 4
    doc.text('Requesting Office/Unit Head', marginLeft, yPos)
    doc.setFont('helvetica', 'normal')
    yPos += 3
    doc.text('Signature Over Printed Name', marginLeft, yPos)
    yPos += 3
    doc.text('Date: _______________', marginLeft, yPos)

    // Budget Officer Section
    yPos = finalY + 15
    doc.setFontSize(8)
    doc.text('Certified: Funds Available', pageWidth - marginRight - 60, yPos)

    yPos += 15
    doc.line(pageWidth - marginRight - 60, yPos, pageWidth - marginRight, yPos)
    yPos += 4
    doc.setFont('helvetica', 'bold')
    doc.text(data.signatories?.budgetOfficer || '_______________________', pageWidth - marginRight - 60, yPos)
    yPos += 4
    doc.text('Budget Officer', pageWidth - marginRight - 60, yPos)
    doc.setFont('helvetica', 'normal')
    yPos += 3
    doc.text('Signature Over Printed Name', pageWidth - marginRight - 60, yPos)
    yPos += 3
    doc.text('Date: _______________', pageWidth - marginRight - 60, yPos)

    // Approval Section
    yPos += 15
    if (yPos > 250) {
        doc.addPage()
        yPos = 20
    }

    doc.setFont('helvetica', 'bold')
    doc.text('APPROVED:', marginLeft, yPos + 10)

    yPos += 15
    doc.line(marginLeft, yPos, marginLeft + 60, yPos)
    yPos += 4
    doc.setFont('helvetica', 'bold')
    doc.text(data.signatories?.accountant || '_______________________', marginLeft, yPos)
    yPos += 4
    doc.text('Chief Accountant/Head of Agency', marginLeft, yPos)
    doc.setFont('helvetica', 'normal')
    yPos += 3
    doc.text('Signature Over Printed Name', marginLeft, yPos)
    yPos += 3
    doc.text('Date: _______________', marginLeft, yPos)

    // Save PDF
    const filename = `OBR_${data.obrId || 'draft'}_${new Date().getTime()}.pdf`
    doc.save(filename)
}
