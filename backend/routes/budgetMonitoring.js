import express from 'express'
import { pool } from '../db.js'

const router = express.Router()

// Get departments that have allocations in a specific fund or branch
router.get('/departments-by-fund', async (req, res) => {
    try {
        const { fundId, branchId } = req.query

        if ((!fundId || fundId === '') && (!branchId || branchId === '')) {
            // If no fund or branch is selected, return all departments
            const query = 'SELECT dept_id, dept_name FROM departments ORDER BY dept_name'
            const result = await pool.query(query)
            return res.json(result.rows)
        }

        let query = ''
        let params = []

        if (fundId) {
            // Get departments that have allocations in the specified fund
            query = `
                SELECT DISTINCT d.dept_id, d.dept_name
                FROM departments d
                INNER JOIN budget_alotments ba ON d.dept_id = ba.dept_id
                WHERE ba.fund_id = $1
                ORDER BY d.dept_name
            `
            params = [parseInt(fundId)]
        } else if (branchId) {
            // Get departments that have allocations in any fund belonging to the specified branch
            query = `
                SELECT DISTINCT d.dept_id, d.dept_name
                FROM departments d
                INNER JOIN budget_alotments ba ON d.dept_id = ba.dept_id
                INNER JOIN funds f ON ba.fund_id = f.fund_id
                WHERE f.branch_id = $1
                ORDER BY d.dept_name
            `
            params = [branchId]
        }

        const result = await pool.query(query, params)
        res.json(result.rows)
    } catch (err) {
        console.error('Error fetching departments by fund:', err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

// Get filtered expenses from obligations table
router.get('/expenses', async (req, res) => {
    try {
        const { fundId, deptId, search, status, branchId } = req.query
        console.log('Fetching expenses with filters:', { fundId, deptId, search, status, branchId })

        let query = `
            SELECT 
                o.obr_id as id,
                o.payee,
                o.created_at,
                o.procurement_type,
                o.amount,
                o.remaining_balance,
                o.dept_id,
                ba.fund_id,
                d.dept_name,
                f.fund_name,
                o.status,
                CASE
                    WHEN EXISTS (
                        SELECT 1
                        FROM jev_lines jl
                        INNER JOIN jev_headers jh ON jl.jev_id = jh.jev_id
                        WHERE jh.obr_id = o.obr_id
                        AND jl.credit_status = false
                        AND jh.status IN (3, 4)
                    ) THEN true
                    ELSE false
                END AS has_liability
            FROM obligations o
            LEFT JOIN budget_alotments ba ON o.budget_alotment_id = ba.id
            LEFT JOIN departments d ON o.dept_id = d.dept_id
            LEFT JOIN funds f ON ba.fund_id = f.fund_id
            WHERE 1=1
        `

        const params = []
        let paramIndex = 1

        // Apply branch filter
        if (branchId && branchId !== '') {
            query += ` AND f.branch_id = $${paramIndex}`
            params.push(branchId)
            paramIndex++
        }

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

        // Apply status filter
        if (status && status !== '') {
            if (status === '0') {
                // Pending filter includes both status 0 (Pending) and status 1 (Final Approval)
                query += ` AND o.status IN (0, 1)`
            } else {
                query += ` AND o.status = $${paramIndex}`
                params.push(parseInt(status))
                paramIndex++
            }
        } else {
            // Exclude rejected (status = 2) from All Status view
            query += ` AND o.status != 2`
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
        const formattedResults = result.rows.map((row) => {
            // Map status to string
            let statusText = 'Unknown'
            const statusNum = parseInt(row.status)
            switch (statusNum) {
                case 0:
                    statusText = 'Pending'
                    break
                case 1:
                    statusText = 'Final Approval'
                    break
                case 2:
                    statusText = 'Rejected'
                    break
                case 3:
                    statusText = 'Approved'
                    break
                case 4:
                    statusText = 'Paid'
                    break
            }

            return {
                id: row.id,
                payee: row.payee || 'N/A',
                createdAt: new Date(row.created_at).toLocaleString('en-US', {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true,
                }),
                procurementType: row.procurement_type || 'N/A',
                amount: parseFloat(row.amount) || 0,
                remainingBalance: parseFloat(row.remaining_balance) || 0,
                status: statusText,
                statusValue: statusNum,
                deptName: row.dept_name,
                fundName: row.fund_name,
                hasLiability: row.has_liability === true,
            }
        })

        res.json(formattedResults)
    } catch (err) {
        console.error('Error fetching budget monitoring expenses:', err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

// Get detailed information for a specific obligation with related JEVs
router.get('/expenses/:id', async (req, res) => {
    try {
        const { id } = req.params

        // Query Obligation Request
        const query = `
            SELECT 
                o.obr_id,
                o.dept_id,
                o.payee,
                o.fund_cluster_code,
                o.address,
                o.mfo_pap,
                o.purpose,
                o.amount,
                o.remaining_balance,
                o.procurement_type,
                o.created_at,
                o.created_by_id,
                o.status,
                d.dept_name,
                ba.allocated_amount,
                ba.fund_id,
                f.fund_name,
                b.branch_name,
                u1.username as created_by,
                u1.first_name,
                u1.last_name,
                u2.username as verified_by,
                o.verified_at,
                u3.username as approved_by,
                o.approved_at,
                u4.username as rejected_by,
                o.rejected_at
            FROM obligations o
            LEFT JOIN departments d ON o.dept_id = d.dept_id
            LEFT JOIN budget_alotments ba ON o.budget_alotment_id = ba.id
            LEFT JOIN funds f ON ba.fund_id = f.fund_id
            LEFT JOIN branches b ON f.branch_id = b.branch_id
            LEFT JOIN users u1 ON o.created_by_id = u1.user_id
            LEFT JOIN users u2 ON o.verified_by_id = u2.user_id
            LEFT JOIN users u3 ON o.approved_by_id = u3.user_id
            LEFT JOIN users u4 ON o.rejected_by_id = u4.user_id
            WHERE o.obr_id = $1
        `

        const result = await pool.query(query, [id])

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Obligation not found' })
        }

        // Get line items
        const particularsQuery = `
            SELECT 
                particulars,
                uacs_code,
                description,
                quantity,
                amount,
                line_number
            FROM obligation_particulars
            WHERE obr_id = $1
            ORDER BY line_number
        `
        const particularsResult = await pool.query(particularsQuery, [id])

        // Get all related JEVs
        const jevsQuery = `
            SELECT 
                jh.jev_id,
                jh.jev_date,
                jh.created_at,
                jh.status,
                u.username as created_by,
                u.first_name,
                u.last_name
            FROM jev_headers jh
            LEFT JOIN users u ON jh.created_by_id = u.user_id
            WHERE jh.obr_id = $1
            ORDER BY jh.created_at DESC
        `
        const jevsResult = await pool.query(jevsQuery, [id])

        const response = {
            ...result.rows[0],
            lineItems: particularsResult.rows,
            relatedJevs: jevsResult.rows.map((jev) => ({
                jev_id: jev.jev_id,
                jev_date: jev.jev_date,
                created_at: jev.created_at,
                status: jev.status,
                created_by: jev.created_by,
                first_name: jev.first_name,
                last_name: jev.last_name,
            })),
            transactionType: 'OBR',
        }

        res.json(response)
    } catch (err) {
        console.error('Error fetching expense details:', err)
        res.status(500).json({ error: 'Database error' })
    }
})

// Get detailed information for a specific JEV
router.get('/jev/:jevId', async (req, res) => {
    try {
        const { jevId } = req.params

        // Query JEV with related obligation data
        const query = `
            SELECT 
                jh.*,
                o.obr_id,
                o.payee,
                o.dept_id,
                o.amount as obr_amount,
                o.remaining_balance,
                o.purpose,
                o.procurement_type,
                d.dept_name,
                ba.allocated_amount,
                f.fund_name,
                u1.username as created_by,
                u1.first_name,
                u1.last_name,
                u2.username as verified_by,
                jh.verified_at,
                u3.username as approved_by,
                jh.approved_at,
                u4.username as rejected_by,
                jh.rejected_at
            FROM jev_headers jh
            INNER JOIN obligations o ON jh.obr_id = o.obr_id
            LEFT JOIN departments d ON o.dept_id = d.dept_id
            LEFT JOIN budget_alotments ba ON o.budget_alotment_id = ba.id
            LEFT JOIN funds f ON ba.fund_id = f.fund_id
            LEFT JOIN users u1 ON jh.created_by_id = u1.user_id
            LEFT JOIN users u2 ON jh.verified_by_id = u2.user_id
            LEFT JOIN users u3 ON jh.approved_by_id = u3.user_id
            LEFT JOIN users u4 ON jh.rejected_by_id = u4.user_id
            WHERE jh.jev_id = $1
        `

        const result = await pool.query(query, [jevId])

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'JEV not found' })
        }

        // Get JEV lines
        const linesQuery = `
            SELECT * FROM jev_lines
            WHERE jev_id = $1
            ORDER BY line_id
        `
        const linesResult = await pool.query(linesQuery, [jevId])

        const response = {
            ...result.rows[0],
            lineItems: linesResult.rows,
            transactionType: 'JEV',
        }

        res.json(response)
    } catch (err) {
        console.error('Error fetching JEV details:', err)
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

        let allocatedBudget = 0
        let usedAmount = 0
        let approvedAmount = 0
        let paidViaDebit = 0
        let paidViaCredit = 0

        if (deptId && deptId !== '') {
            // Get allocated budget for the department - directly from budget_alotments
            const allocatedQuery = `
                SELECT COALESCE(SUM(ba.allocated_amount), 0) as total_allocated
                FROM budget_alotments ba
                WHERE ba.fund_id = $1 AND ba.dept_id = $2
            `
            const allocatedResult = await pool.query(allocatedQuery, [parseInt(fundId), deptId])
            allocatedBudget = parseFloat(allocatedResult.rows[0].total_allocated) || 0

            // Calculate used amount for this department (only approved and paid)
            const usedQuery = `
                SELECT COALESCE(SUM(o.amount), 0) as total_used
                FROM obligations o
                LEFT JOIN budget_alotments ba ON o.budget_alotment_id = ba.id
                WHERE ba.fund_id = $1 AND o.dept_id = $2 AND o.status IN (3, 4)
            `
            const usedResult = await pool.query(usedQuery, [parseInt(fundId), deptId])
            usedAmount = parseFloat(usedResult.rows[0].total_used) || 0

            // Get approved amount (only approved and paid: status 3 and 4)
            const approvedQuery = `
                SELECT COALESCE(SUM(o.amount), 0) as total_approved
                FROM obligations o
                LEFT JOIN budget_alotments ba ON o.budget_alotment_id = ba.id
                WHERE ba.fund_id = $1 AND o.dept_id = $2 AND o.status IN (3, 4)
            `
            const approvedResult = await pool.query(approvedQuery, [parseInt(fundId), deptId])
            approvedAmount = parseFloat(approvedResult.rows[0].total_approved) || 0

            // Get paid via debit (credit_status = true, only approved and paid)
            const paidDebitQuery = `
                SELECT COALESCE(SUM(jl.debit), 0) as total_debit
                FROM jev_lines jl
                INNER JOIN jev_headers jh ON jl.jev_id = jh.jev_id
                INNER JOIN obligations o ON jh.obr_id = o.obr_id
                LEFT JOIN budget_alotments ba ON o.budget_alotment_id = ba.id
                WHERE ba.fund_id = $1 AND o.dept_id = $2 AND o.status IN (3, 4) AND jl.credit_status = true
            `
            const paidDebitResult = await pool.query(paidDebitQuery, [parseInt(fundId), deptId])
            paidViaDebit = parseFloat(paidDebitResult.rows[0].total_debit) || 0

            // Get paid via credit (credit_status = false, has liabilities, only approved and paid)
            const paidCreditQuery = `
                SELECT COALESCE(SUM(jl.credit), 0) as total_credit
                FROM jev_lines jl
                INNER JOIN jev_headers jh ON jl.jev_id = jh.jev_id
                INNER JOIN obligations o ON jh.obr_id = o.obr_id
                LEFT JOIN budget_alotments ba ON o.budget_alotment_id = ba.id
                WHERE ba.fund_id = $1 AND o.dept_id = $2 AND o.status IN (3, 4) AND jl.credit_status = false
            `
            const paidCreditResult = await pool.query(paidCreditQuery, [parseInt(fundId), deptId])
            paidViaCredit = parseFloat(paidCreditResult.rows[0].total_credit) || 0
        } else {
            // No department selected, show fund totals (only approved and paid)
            const usedQuery = `
                SELECT COALESCE(SUM(o.amount), 0) as total_used
                FROM obligations o
                LEFT JOIN budget_alotments ba ON o.budget_alotment_id = ba.id
                WHERE ba.fund_id = $1 AND o.status IN (3, 4)
            `
            const usedResult = await pool.query(usedQuery, [parseInt(fundId)])
            usedAmount = parseFloat(usedResult.rows[0].total_used) || 0
            allocatedBudget = totalBudget

            // Get approved amount (only approved and paid: status 3 and 4)
            const approvedQuery = `
                SELECT COALESCE(SUM(o.amount), 0) as total_approved
                FROM obligations o
                LEFT JOIN budget_alotments ba ON o.budget_alotment_id = ba.id
                WHERE ba.fund_id = $1 AND o.status IN (3, 4)
            `
            const approvedResult = await pool.query(approvedQuery, [parseInt(fundId)])
            approvedAmount = parseFloat(approvedResult.rows[0].total_approved) || 0

            // Get paid via debit (credit_status = true, only approved and paid)
            const paidDebitQuery = `
                SELECT COALESCE(SUM(jl.debit), 0) as total_debit
                FROM jev_lines jl
                INNER JOIN jev_headers jh ON jl.jev_id = jh.jev_id
                INNER JOIN obligations o ON jh.obr_id = o.obr_id
                LEFT JOIN budget_alotments ba ON o.budget_alotment_id = ba.id
                WHERE ba.fund_id = $1 AND o.status IN (3, 4) AND jl.credit_status = true
            `
            const paidDebitResult = await pool.query(paidDebitQuery, [parseInt(fundId)])
            paidViaDebit = parseFloat(paidDebitResult.rows[0].total_debit) || 0

            // Get paid via credit (credit_status = false, has liabilities, only approved and paid)
            const paidCreditQuery = `
                SELECT COALESCE(SUM(jl.credit), 0) as total_credit
                FROM jev_lines jl
                INNER JOIN jev_headers jh ON jl.jev_id = jh.jev_id
                INNER JOIN obligations o ON jh.obr_id = o.obr_id
                LEFT JOIN budget_alotments ba ON o.budget_alotment_id = ba.id
                WHERE ba.fund_id = $1 AND o.status IN (3, 4) AND jl.credit_status = false
            `
            const paidCreditResult = await pool.query(paidCreditQuery, [parseInt(fundId)])
            paidViaCredit = parseFloat(paidCreditResult.rows[0].total_credit) || 0
        }

        // Calculate remaining and percentage based on allocated budget
        const remaining = allocatedBudget - usedAmount
        const percentageUsed = allocatedBudget > 0 ? (usedAmount / allocatedBudget) * 100 : 0
        const percentageApproved = allocatedBudget > 0 ? (approvedAmount / allocatedBudget) * 100 : 0
        const percentagePaidDebit = allocatedBudget > 0 ? (paidViaDebit / allocatedBudget) * 100 : 0
        const percentagePaidCredit = allocatedBudget > 0 ? (paidViaCredit / allocatedBudget) * 100 : 0

        res.json({
            fundId: fund.fund_id,
            fundName: fund.fund_name,
            totalBudget,
            allocatedBudget,
            usedAmount,
            remaining,
            percentageUsed: Math.round(percentageUsed * 100) / 100,
            approvedAmount,
            paidViaDebit,
            paidViaCredit,
            percentageApproved: Math.round(percentageApproved * 100) / 100,
            percentagePaidDebit: Math.round(percentagePaidDebit * 100) / 100,
            percentagePaidCredit: Math.round(percentagePaidCredit * 100) / 100,
        })
    } catch (err) {
        console.error('Error calculating budget usage:', err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

export default router
