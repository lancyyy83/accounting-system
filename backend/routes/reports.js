import express from 'express'
import { pool } from '../db.js'

const router = express.Router()

// Health check endpoint
router.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Reports API is running' })
})

// Get Income Statement data
router.get('/income-statement', async (req, res) => {
    try {
        const { startDate, endDate } = req.query

        if (!startDate || !endDate) {
            return res.status(400).json({
                error: 'Start date and end date are required',
            })
        }

        // Get all expenses/obligations within date range
        const query = `
            SELECT 
                o.obr_id,
                o.created_at as date,
                o.payee as description,
                o.amount,
                o.purpose,
                op.uacs_code as code,
                op.particulars
            FROM obligations o
            LEFT JOIN obligation_particulars op ON o.obr_id = op.obr_id
            WHERE o.created_at BETWEEN $1 AND $2
            ORDER BY o.created_at DESC
        `

        const result = await pool.query(query, [startDate, endDate])

        // Calculate totals
        const totalExpenses = result.rows.reduce((sum, row) => sum + parseFloat(row.amount || 0), 0)

        res.json({
            data: result.rows,
            summary: {
                totalExpenses,
                count: result.rows.length,
            },
        })
    } catch (error) {
        console.error('Error fetching income statement:', error)
        res.status(500).json({ error: error.message })
    }
})

// Get Balance Sheet data
router.get('/balance-sheet', async (req, res) => {
    try {
        const { startDate, endDate } = req.query

        if (!startDate || !endDate) {
            return res.status(400).json({
                error: 'Start date and end date are required',
            })
        }

        // For now, we'll use a simple query
        // In a real system, you'd have an assets table
        const assetsQuery = `
            SELECT 
                ba.id as asset_id,
                f.fund_name as name,
                ba.allocated_amount as acquisition_cost,
                ba.created_at as acquisition_date
            FROM budget_alotments ba
            LEFT JOIN funds f ON ba.fund_id = f.fund_id
            WHERE ba.created_at BETWEEN $1 AND $2
            ORDER BY ba.created_at DESC
        `

        const assetsResult = await pool.query(assetsQuery, [startDate, endDate])

        // Calculate depreciation (simplified)
        const assets = assetsResult.rows.map((asset) => {
            const acquisitionCost = parseFloat(asset.acquisition_cost || 0)
            const usefulLife = 5 // Default 5 years
            const salvageValue = acquisitionCost * 0.1 // 10% salvage value
            const depreciableAmount = acquisitionCost - salvageValue
            const annualDepreciation = depreciableAmount / usefulLife

            const years = Math.floor((new Date() - new Date(asset.acquisition_date)) / (365 * 24 * 60 * 60 * 1000))
            const accumulatedDepreciation = Math.min(annualDepreciation * years, depreciableAmount)
            const bookValue = acquisitionCost - accumulatedDepreciation

            return {
                ...asset,
                acquisition_cost: acquisitionCost,
                useful_life: usefulLife,
                salvage_value: salvageValue,
                annual_depreciation: annualDepreciation,
                accumulated_depreciation: accumulatedDepreciation,
                book_value: bookValue,
            }
        })

        const totalAssets = assets.reduce((sum, asset) => sum + asset.book_value, 0)

        res.json({
            data: assets,
            summary: {
                totalAssets,
                count: assets.length,
            },
        })
    } catch (error) {
        console.error('Error fetching balance sheet:', error)
        res.status(500).json({ error: error.message })
    }
})

// Get Cash Flow Statement data
router.get('/cash-flow', async (req, res) => {
    try {
        const { startDate, endDate } = req.query

        if (!startDate || !endDate) {
            return res.status(400).json({
                error: 'Start date and end date are required',
            })
        }

        // Get cash outflows (expenses/obligations)
        const outflowQuery = `
            SELECT 
                SUM(amount) as total_outflow
            FROM obligations
            WHERE created_at BETWEEN $1 AND $2
        `

        // Get cash inflows (budget allocations)
        const inflowQuery = `
            SELECT 
                SUM(allocated_amount) as total_inflow
            FROM budget_alotments
            WHERE created_at BETWEEN $1 AND $2
        `

        const outflowResult = await pool.query(outflowQuery, [startDate, endDate])
        const inflowResult = await pool.query(inflowQuery, [startDate, endDate])

        const cashOutflow = parseFloat(outflowResult.rows[0]?.total_outflow || 0)
        const cashInflow = parseFloat(inflowResult.rows[0]?.total_inflow || 0)
        const netCashFlow = cashInflow - cashOutflow

        res.json({
            data: {
                cashInflow,
                cashOutflow,
                netCashFlow,
            },
            summary: {
                cashInflow,
                cashOutflow,
                netCashFlow,
            },
        })
    } catch (error) {
        console.error('Error fetching cash flow:', error)
        res.status(500).json({ error: error.message })
    }
})

// Generate report (returns formatted data for download)
router.post('/generate', async (req, res) => {
    try {
        const { reportType, startDate, endDate, format, paperSize, reportName } = req.body

        if (!reportType || !startDate || !endDate) {
            return res.status(400).json({
                error: 'Report type, start date, and end date are required',
            })
        }

        let reportData = {}
        let endpoint = ''

        // Fetch data based on report type
        switch (reportType) {
            case 'income':
                endpoint = '/income-statement'
                break
            case 'balance':
                endpoint = '/balance-sheet'
                break
            case 'cash':
                endpoint = '/cash-flow'
                break
            default:
                return res.status(400).json({ error: 'Invalid report type' })
        }

        // In a real implementation, you would:
        // 1. Fetch the data
        // 2. Generate PDF or Word document using libraries like pdfkit or docx
        // 3. Return the file as a download

        // For now, we'll return a success message with metadata
        res.json({
            success: true,
            message: 'Report generated successfully',
            metadata: {
                reportType,
                startDate,
                endDate,
                format,
                paperSize,
                reportName: reportName || `${reportType}-statement-${Date.now()}`,
                generatedAt: new Date().toISOString(),
            },
        })
    } catch (error) {
        console.error('Error generating report:', error)
        res.status(500).json({ error: error.message })
    }
})
// Get General Ledger data
router.get('/general-ledger', async (req, res) => {
    try {
        const { fundId, deptId, accountCode, startDate, endDate } = req.query

        let query = `
            SELECT 
                jh.jev_id,
                jh.jev_date,
                o.payee,
                o.purpose,
                f.fund_name,
                d.dept_name,
                op.uacs_code,
                op.particulars as account_name,
                jl.debit,
                jl.credit,
                jl.credit_status
            FROM jev_headers jh
            JOIN jev_lines jl ON jh.jev_id = jl.jev_id
            JOIN obligations o ON jh.obr_id = o.obr_id
            JOIN obligation_particulars op ON o.obr_id = op.obr_id
            JOIN departments d ON o.dept_id = d.dept_id
            LEFT JOIN budget_alotments ba ON o.budget_alotment_id = ba.id
            LEFT JOIN funds f ON ba.fund_id = f.fund_id
            WHERE jh.status = 3
        `

        const params = []
        let paramCount = 1

        if (fundId) {
            query += ` AND ba.fund_id = $${paramCount++}`
            params.push(fundId)
        }

        if (deptId) {
            query += ` AND o.dept_id = $${paramCount++}`
            params.push(deptId)
        }

        if (accountCode) {
            query += ` AND op.uacs_code = $${paramCount++}`
            params.push(accountCode)
        }

        if (startDate && endDate) {
            query += ` AND jh.jev_date BETWEEN $${paramCount++} AND $${paramCount++}`
            params.push(startDate, endDate)
        }

        query += ` ORDER BY op.uacs_code ASC, jh.jev_date ASC, jh.jev_id ASC`

        const result = await pool.query(query, params)
        res.json(result.rows)
    } catch (error) {
        console.error('Error fetching general ledger:', error)
        res.status(500).json({ error: error.message })
    }
})
export default router
