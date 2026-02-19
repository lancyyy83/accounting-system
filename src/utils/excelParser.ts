import * as XLSX from 'xlsx'

export interface UacsOption {
    classification: string
    subClass: string
    group: string
    objectCode: string
    subObjectCode: string
    uacs: string
    status: string
    label: string
    value: string
}

export interface FundClusterOption {
    fundCluster: string
    uacs: string
    status: string
    label: string
    value: string
}

export interface ProgramProjectOption {
    code: string
    description: string
    status: string
    label: string
    value: string
}

export interface RegionOption {
    name: string
    uacs: string
}

export const parseUacsExcel = async (filePath: string): Promise<UacsOption[]> => {
    try {
        const response = await fetch(filePath)
        const arrayBuffer = await response.arrayBuffer()
        const workbook = XLSX.read(arrayBuffer, { type: 'array' })
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[]

        return jsonData.map((row) => ({
            classification: row['Classification'] || '',
            subClass: row['Sub-Class'] || '',
            group: row['Group'] || '',
            objectCode: row['Object Code'] || '',
            subObjectCode: row['Sub-Object Code'] || '',
            uacs: row['UACS'] || '',
            status: row['Status'] || '',
            label: `${row['UACS']} - ${row['Sub-Object Code']}`,
            value: row['UACS'] || '',
        }))
    } catch (error) {
        console.error('Error parsing UACS Excel file:', error)
        return []
    }
}

export const parseFundClusterExcel = async (filePath: string): Promise<FundClusterOption[]> => {
    try {
        const response = await fetch(filePath)
        const arrayBuffer = await response.arrayBuffer()
        const workbook = XLSX.read(arrayBuffer, { type: 'array' })
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[]

        return jsonData.map((row) => ({
            fundCluster: row['Fund Cluster'] || '',
            uacs: row['UACS'] || '',
            status: row['Status'] || '',
            label: `${row['UACS']} - ${row['Fund Cluster']}`,
            value: row['UACS'] || '',
        }))
    } catch (error) {
        console.error('Error parsing Fund Cluster Excel file:', error)
        return []
    }
}

export const parseProgramProjectExcel = async (filePath: string): Promise<ProgramProjectOption[]> => {
    try {
        const response = await fetch(filePath)
        const arrayBuffer = await response.arrayBuffer()
        const workbook = XLSX.read(arrayBuffer, { type: 'array' })
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[]

        // Map all rows (no headers, so include row 0)
        return jsonData
            .filter((row) => row[0]) // Filter out empty rows
            .map((row) => {
                const code = String(row[0] || '')
                const description = String(row[1] || '')
                const category = String(row[2] || '')
                const status = String(row[3] || 'Active')

                return {
                    code,
                    description,
                    status,
                    label: `${code} - ${description} - ${category}`,
                    value: code,
                }
            })
    } catch (error) {
        console.error('Error parsing Program/Project Excel file:', error)
        return []
    }
}

export const parseRegionExcel = async (filePath: string): Promise<RegionOption[]> => {
    try {
        const response = await fetch(filePath)
        const arrayBuffer = await response.arrayBuffer()
        const workbook = XLSX.read(arrayBuffer, { type: 'array' })
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[]

        return jsonData.map((row) => ({
            name: String(row['Region'] || ''),
            uacs: String(row['UACS'] || ''),
        }))
    } catch (error) {
        console.error('Error parsing Region Excel file:', error)
        return []
    }
}
