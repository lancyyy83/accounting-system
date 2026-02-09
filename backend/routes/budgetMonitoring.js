import express from 'express'
import { pool } from '../index.js'

const router = express.Router()

// Get filtered expenses from obligations table
router.get('/expenses', async (req, res) => {
    try {
        const { fundId, deptId, search } = req.query
        console.log('Fetching expenses with filters:', { fundId, deptId, search })
        
        let query = `
            SELECT 
                o.obr_id as id,
                o.payee,
                o.created_at,
                o.procurement_type,
                o.amount,
                o.dept_id,
                ba.fund_id,
                d.dept_name,
                f.fund_name
            FROM obligations o
            LEFT JOIN budget_alotments ba ON o.id = ba.id
            LEFT JOIN departments d ON o.dept_id = d.dept_id
            LEFT JOIN funds f ON ba.fund_id = f.fund_id
            WHERE 1=1
        `
        
        const params = []
        let paramIndex = 1
        
        // Apply fund filter
        if (fundId && fundId !== '') {
            query += ` AND ba.fund_id = $${paramIndex}`
            params.push(parseInt(fundId))
            paramIndex++
        }
        
        // Apply department filter
        if (deptId && deptId !== '') {
            query += ` AND o.dept_id = $${paramIndex}`
            params.push(deptId)
            paramIndex++
        }
        
        // Apply search filter
        if (search && search !== '') {
            query += ` AND (o.payee ILIKE $${paramIndex} OR CAST(o.procurement_type AS TEXT) ILIKE $${paramIndex} OR o.obr_id ILIKE $${paramIndex})`
            params.push(`%${search}%`)
            paramIndex++
        }
        
        query += ` ORDER BY o.created_at DESC`
        
        console.log('Executing query:', query)
        console.log('With params:', params)
        
        const result = await pool.query(query, params)
        console.log(`Found ${result.rows.length} obligations`)
        
        // Format results
        const formattedResults = result.rows.map(row => ({
            id: row.id,
            payee: row.payee || 'N/A',
            createdAt: new Date(row.created_at).toLocaleString('en-US', {
                day: '2-digit',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            }),
            procurementType: row.procurement_type || 'N/A',
            amount: parseFloat(row.amount) || 0,
            deptName: row.dept_name,
            fundName: row.fund_name
        }))
        
        res.json(formattedResults)
    } catch (err) {
        console.error('Error fetching budget monitoring expenses:', err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

// Get detailed information for a specific obligation
router.get('/expenses/:id', async (req, res) => {
    try {
        const { id } = req.params
        
        const query = `
            SELECT 
                o.*,
                d.dept_name,
                ba.allocated_amount,
                f.fund_name,
                u.username as created_by,
                u.first_name,
                u.last_name
            FROM obligations o
            LEFT JOIN departments d ON o.dept_id = d.dept_id
            LEFT JOIN budget_alotments ba ON o.id = ba.id
            LEFT JOIN funds f ON ba.fund_id = f.fund_id
            LEFT JOIN users u ON o.created_by_id = u.user_id
            WHERE o.obr_id = $1
        `
        
        const result = await pool.query(query, [id])
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Obligation not found' })
        }
        
        // Get line items
        const particularsQuery = `
            SELECT * FROM obligation_particulars
            WHERE obr_id = $1
            ORDER BY line_number
        `
        const particularsResult = await pool.query(particularsQuery, [id])
        
        const response = {
            ...result.rows[0],
            lineItems: particularsResult.rows
        }
        
        res.json(response)
    } catch (err) {
        console.error('Error fetching expense details:', err)
        res.status(500).json({ error: 'Database error' })
    }
})

// Get budget usage statistics
router.get('/budget-usage', async (req, res) => {
    try {
        const { fundId, deptId } = req.query
        
        if (!fundId || fundId === '') {
            return res.status(400).json({ error: 'Fund ID is required' })
        }
        
        // Get fund total budget
        const fundQuery = `
            SELECT fund_id, fund_name, total_budget_amount
            FROM funds
            WHERE fund_id = $1
        `
        const fundResult = await pool.query(fundQuery, [parseInt(fundId)])
        
        if (fundResult.rows.length === 0) {
            return res.status(404).json({ error: 'Fund not found' })
        }
        
        const fund = fundResult.rows[0]
        const totalBudget = parseFloat(fund.total_budget_amount) || 0
        
        // Calculate used amount from obligations
        let usedQuery = `
            SELECT COALESCE(SUM(o.amount), 0) as total_used
            FROM obligations o
            LEFT JOIN budget_alotments ba ON o.id = ba.id
            WHERE ba.fund_id = $1
        `
        
        const params = [parseInt(fundId)]
        
        // Add department filter if provided
        if (deptId && deptId !== '') {
            usedQuery += ` AND o.dept_id = $2`
            params.push(deptId)
        }
        
        const usedResult = await pool.query(usedQuery, params)
        const usedAmount = parseFloat(usedResult.rows[0].total_used) || 0
        
        // Calculate remaining and percentage
        const remaining = totalBudget - usedAmount
        const percentageUsed = totalBudget > 0 ? (usedAmount / totalBudget) * 100 : 0
        
        res.json({
            fundId: fund.fund_id,
            fundName: fund.fund_name,
            totalBudget,
            usedAmount,
            remaining,
            percentageUsed: Math.round(percentageUsed * 100) / 100
        })
    } catch (err) {
        console.error('Error calculating budget usage:', err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

export default router
