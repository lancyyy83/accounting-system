import express from 'express'
import { pool } from '../db.js'

const router = express.Router()

// Get next OBR number
router.get('/next-obr-number', async (req, res) => {
    try {
        const query = `
            SELECT obr_id FROM obligations 
            WHERE obr_id LIKE 'OBR-%'
            ORDER BY created_at DESC 
            LIMIT 1
        `
        const result = await pool.query(query)

        let nextNumber = 1
        if (result.rows.length > 0) {
            const lastObrId = result.rows[0].obr_id
            const match = lastObrId.match(/OBR-(\d{4})-(\d{4})/)
            if (match) {
                const year = new Date().getFullYear()
                const lastYear = parseInt(match[1])
                const lastNum = parseInt(match[2])

                if (year === lastYear) {
                    nextNumber = lastNum + 1
                } else {
                    nextNumber = 1
                }
            }
        }

        const year = new Date().getFullYear()
        const obrNumber = `OBR-${year}-${String(nextNumber).padStart(4, '0')}`

        res.json({ obrNumber })
    } catch (error) {
        console.error('Error generating OBR number:', error)
        res.status(500).json({ error: error.message })
    }
})

// Get OBR-specific budget usage (includes pending status 0)
router.get('/budget-usage', async (req, res) => {
    try {
        const { fundId, deptId } = req.query

        if (!fundId || !deptId) {
            return res.status(400).json({ error: 'Fund ID and Department ID are required' })
        }

        // 1. Get allocated budget for this dept/fund
        const allocatedQuery = `
            SELECT COALESCE(SUM(allocated_amount), 0) as total_allocated
            FROM budget_alotments
            WHERE fund_id = $1 AND dept_id = $2
        `
        const allocatedResult = await pool.query(allocatedQuery, [fundId, deptId])
        const allocated = parseFloat(allocatedResult.rows[0].total_allocated) || 0

        // 2. Get used amount (Status 0, 1, 3, 4)
        // 0 = Pending, 1 = Verified/Final Queue, 3 = Approved, 4 = Paid
        // 2 = Rejected is excluded
        const usedQuery = `
            SELECT COALESCE(SUM(o.amount), 0) as total_used
            FROM obligations o
            JOIN budget_alotments ba ON o.budget_alotment_id = ba.id
            WHERE ba.fund_id = $1 AND ba.dept_id = $2 AND o.status IN (0, 1, 3, 4)
        `
        const usedResult = await pool.query(usedQuery, [fundId, deptId])
        const used = parseFloat(usedResult.rows[0].total_used) || 0

        res.json({
            allocated,
            used,
            remaining: allocated - used,
        })
    } catch (error) {
        console.error('Error fetching OBR budget usage:', error)
        res.status(500).json({ error: error.message })
    }
})

// Create new obligation with line items
router.post('/', async (req, res) => {
    const client = await pool.connect()

    try {
        await client.query('BEGIN')

        const { obrId, deptId, budgetAllocationId, vendorId, payee, fundClusterCode, address, mfoPapCode, purpose, totalAmount, procurementType, lineItems, createdById } = req.body

        // Validate required field
        if (!createdById) {
            return res.status(400).json({
                success: false,
                message: 'User authentication required',
            })
        }

        // Insert into obligations table
        const obligationQuery = `
            INSERT INTO obligations (
                obr_id, dept_id, id, vendor_id, payee, fund_cluster_code, 
                address, mfo_pap, purpose, amount, remaining_balance, status, 
                procurement_type, created_by_id, budget_alotment_id
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
            RETURNING *
        `

        const obligationValues = [
            obrId,
            deptId,
            budgetAllocationId,
            vendorId, // $4
            payee,
            fundClusterCode,
            address,
            mfoPapCode,
            purpose,
            totalAmount,
            totalAmount, // remaining_balance initially same as amount
            0, // status: 0 = pending/draft
            procurementType,
            createdById,
            budgetAllocationId, // budget_alotment_id
        ]

        const obligationResult = await client.query(obligationQuery, obligationValues)

        // Insert line items into obligation_particulars table
        for (let i = 0; i < lineItems.length; i++) {
            const item = lineItems[i]
            const particularsQuery = `
                INSERT INTO obligation_particulars (
                    obr_id, particulars, uacs_code, description, quantity, amount, line_number
                ) VALUES ($1, $2, $3, $4, $5, $6, $7)
            `

            const particularsValues = [obrId, item.particulars, item.uacsCode, item.description || null, item.quantity || null, item.amount, i + 1]

            await client.query(particularsQuery, particularsValues)
        }

        await client.query('COMMIT')

        res.status(201).json({
            success: true,
            message: 'Obligation request created successfully',
            data: obligationResult.rows[0],
        })
    } catch (error) {
        await client.query('ROLLBACK')
        console.error('Error creating obligation:', error)
        res.status(500).json({
            success: false,
            message: 'Failed to create obligation request',
            error: error.message,
        })
    } finally {
        client.release()
    }
})

// Get all approved and paid line items for Charts of Accounts with detailed filtering and pagination
router.get('/approved-particulars', async (req, res) => {
    try {
        const { region, branch, fund, department, search, page = 1, limit = 10 } = req.query
        const offset = (parseInt(page) - 1) * parseInt(limit)

        let queryParams = []
        let filterConditions = ['o.status IN (3, 4)']

        if (region) {
            queryParams.push(region)
            filterConditions.push(`b.region = $${queryParams.length}`)
        }
        if (branch) {
            queryParams.push(branch)
            filterConditions.push(`b.branch_id = $${queryParams.length}`)
        }
        if (fund) {
            queryParams.push(fund)
            filterConditions.push(`f.fund_id = $${queryParams.length}`)
        }
        if (department) {
            queryParams.push(department)
            filterConditions.push(`o.dept_id = $${queryParams.length}`)
        }
        if (search) {
            queryParams.push(`%${search}%`)
            filterConditions.push(`(op.uacs_code ILIKE $${queryParams.length} OR op.description ILIKE $${queryParams.length} OR o.obr_id ILIKE $${queryParams.length})`)
        }

        const whereClause = filterConditions.length > 0 ? `WHERE ${filterConditions.join(' AND ')}` : ''

        // Get total count for pagination
        const countQuery = `
            SELECT COUNT(*) 
            FROM obligation_particulars op
            JOIN obligations o ON op.obr_id = o.obr_id
            LEFT JOIN branches b ON o.budget_alotment_id IN (SELECT id FROM budget_alotments ba WHERE ba.id = o.budget_alotment_id) --- This is a bit complex, let's simplify join
            LEFT JOIN budget_alotments ba ON o.budget_alotment_id = ba.id
            LEFT JOIN branches b2 ON ba.fund_id IN (SELECT fund_id FROM funds WHERE fund_id = ba.fund_id)
            LEFT JOIN funds f ON ba.fund_id = f.fund_id
            LEFT JOIN branches b3 ON f.branch_id = b3.branch_id
            ${whereClause}
        `
        // Actually, let's use the same joins as the data query for the count
        const countFullQuery = `
            SELECT COUNT(*) 
            FROM obligation_particulars op
            JOIN obligations o ON op.obr_id = o.obr_id
            LEFT JOIN departments d ON o.dept_id = d.dept_id
            LEFT JOIN budget_alotments ba ON o.budget_alotment_id = ba.id
            LEFT JOIN funds f ON ba.fund_id = f.fund_id
            LEFT JOIN branches b ON f.branch_id = b.branch_id
            ${whereClause}
        `
        const countResult = await pool.query(countFullQuery, queryParams)
        const totalItems = parseInt(countResult.rows[0].count)

        const query = `
            SELECT 
                op.uacs_code,
                op.description as account_title,
                o.procurement_type,
                op.amount,
                o.obr_id,
                b.region,
                b.branch_name,
                f.fund_name,
                d.dept_name
            FROM obligation_particulars op
            JOIN obligations o ON op.obr_id = o.obr_id
            LEFT JOIN departments d ON o.dept_id = d.dept_id
            LEFT JOIN budget_alotments ba ON o.budget_alotment_id = ba.id
            LEFT JOIN funds f ON ba.fund_id = f.fund_id
            LEFT JOIN branches b ON f.branch_id = b.branch_id
            ${whereClause}
            ORDER BY o.approved_at DESC, op.line_number ASC
            LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}
        `

        const dataResult = await pool.query(query, [...queryParams, parseInt(limit), offset])

        res.json({
            data: dataResult.rows,
            total: totalItems,
            page: parseInt(page),
            limit: parseInt(limit),
            totalPages: Math.ceil(totalItems / parseInt(limit)),
        })
    } catch (error) {
        console.error('Error fetching approved particulars:', error)
        res.status(500).json({ error: error.message })
    }
})

// Get all obligations
router.get('/', async (req, res) => {
    try {
        const query = `
            SELECT 
                o.*,
                d.dept_name,
                v.company_name as vendor_name,
                ba.allocated_amount,
                f.fund_name,
                b.branch_name,
                u1.username as created_by,
                u2.username as verified_by,
                u3.username as approved_by,
                u4.username as rejected_by
            FROM obligations o
            LEFT JOIN departments d ON o.dept_id = d.dept_id
            LEFT JOIN vendors v ON o.vendor_id = v.vendor_id
            LEFT JOIN budget_alotments ba ON o.budget_alotment_id = ba.id
            LEFT JOIN funds f ON ba.fund_id = f.fund_id
            LEFT JOIN branches b ON f.branch_id = b.branch_id
            LEFT JOIN users u1 ON o.created_by_id = u1.user_id
            LEFT JOIN users u2 ON o.verified_by_id = u2.user_id
            LEFT JOIN users u3 ON o.approved_by_id = u3.user_id
            LEFT JOIN users u4 ON o.rejected_by_id = u4.user_id
            ORDER BY o.created_at DESC
        `

        const result = await pool.query(query)
        res.json(result.rows)
    } catch (error) {
        console.error('Error fetching obligations:', error)
        res.status(500).json({ error: error.message })
    }
})

// Get obligation by ID with line items
router.get('/:obrId', async (req, res) => {
    try {
        const { obrId } = req.params

        // Get obligation header
        const obligationQuery = `
            SELECT 
                o.*,
                d.dept_name,
                v.company_name as vendor_name,
                ba.allocated_amount,
                f.fund_name,
                b.branch_name,
                u1.username as created_by,
                u2.username as verified_by,
                u3.username as approved_by,
                u4.username as rejected_by
            FROM obligations o
            LEFT JOIN departments d ON o.dept_id = d.dept_id
            LEFT JOIN vendors v ON o.vendor_id = v.vendor_id
            LEFT JOIN budget_alotments ba ON o.budget_alotment_id = ba.id
            LEFT JOIN funds f ON ba.fund_id = f.fund_id
            LEFT JOIN branches b ON f.branch_id = b.branch_id
            LEFT JOIN users u1 ON o.created_by_id = u1.user_id
            LEFT JOIN users u2 ON o.verified_by_id = u2.user_id
            LEFT JOIN users u3 ON o.approved_by_id = u3.user_id
            LEFT JOIN users u4 ON o.rejected_by_id = u4.user_id
            WHERE o.obr_id = $1
        `

        const obligationResult = await pool.query(obligationQuery, [obrId])

        if (obligationResult.rows.length === 0) {
            return res.status(404).json({ error: 'Obligation not found' })
        }

        // Get line items
        const particularsQuery = `
            SELECT * FROM obligation_particulars
            WHERE obr_id = $1
            ORDER BY line_number
        `

        const particularsResult = await pool.query(particularsQuery, [obrId])

        const response = {
            ...obligationResult.rows[0],
            lineItems: particularsResult.rows,
        }

        res.json(response)
    } catch (error) {
        console.error('Error fetching obligation:', error)
        res.status(500).json({ error: error.message })
    }
})

// Move obligation to Final Approval
router.put('/:id/move-final', async (req, res) => {
    const client = await pool.connect()

    try {
        const { id } = req.params
        const { userId } = req.body

        await client.query('BEGIN')

        const checkQuery = `
            SELECT obr_id, status 
            FROM obligations
            WHERE obr_id = $1
        `
        const checkResult = await client.query(checkQuery, [id])

        if (checkResult.rows.length === 0) {
            await client.query('ROLLBACK')
            return res.status(404).json({
                success: false,
                message: 'Obligation not found',
            })
        }

        const updateQuery = `
            UPDATE obligations
            SET status = 1, verified_by_id = $2, verified_at = CURRENT_TIMESTAMP
            WHERE obr_id = $1
            RETURNING *
        `
        const updateResult = await client.query(updateQuery, [id, userId || null])

        await client.query('COMMIT')

        res.json({
            success: true,
            message: 'Moved to Final Approval successfully',
            data: updateResult.rows[0],
        })
    } catch (error) {
        await client.query('ROLLBACK')
        console.error('Error moving to final approval:', error)

        res.status(500).json({
            success: false,
            message: 'Failed to move obligation to final approval',
            error: error.message,
        })
    } finally {
        client.release()
    }
})

// Approve obligation
router.put('/:id/approve', async (req, res) => {
    const client = await pool.connect()

    try {
        const { id } = req.params
        const { userId } = req.body

        await client.query('BEGIN')

        const checkQuery = `
            SELECT obr_id, status 
            FROM obligations
            WHERE obr_id = $1
        `
        const checkResult = await client.query(checkQuery, [id])

        if (checkResult.rows.length === 0) {
            await client.query('ROLLBACK')
            return res.status(404).json({
                success: false,
                message: 'Obligation not found',
            })
        }

        const updateQuery = `
            UPDATE obligations
            SET status = 3, approved_by_id = $2, approved_at = CURRENT_TIMESTAMP
            WHERE obr_id = $1
            RETURNING *
        `
        const updateResult = await client.query(updateQuery, [id, userId || null])

        await client.query('COMMIT')

        res.json({
            success: true,
            message: 'Obligation approved successfully',
            data: updateResult.rows[0],
        })
    } catch (error) {
        await client.query('ROLLBACK')
        console.error('Error approving obligation:', error)

        res.status(500).json({
            success: false,
            message: 'Failed to approve obligation',
            error: error.message,
        })
    } finally {
        client.release()
    }
})

// Reject obligation
router.put('/:id/reject', async (req, res) => {
    const client = await pool.connect()
    try {
        const { id } = req.params
        const { userId, rejectMsg } = req.body
        await client.query('BEGIN')
        const updateQuery = `
            UPDATE obligations
            SET status = 2, rejected_by_id = $2, rejected_at = CURRENT_TIMESTAMP, reject_msg = $3
            WHERE obr_id = $1
            RETURNING *
        `
        const result = await client.query(updateQuery, [id, userId || null, rejectMsg || null])
        await client.query('COMMIT')
        res.json({ success: true, message: 'Obligation rejected successfully', data: result.rows[0] })
    } catch (error) {
        await client.query('ROLLBACK')
        res.status(500).json({ success: false, error: error.message })
    } finally {
        client.release()
    }
})

// Return obligation for verification
router.put('/:id/return-verification', async (req, res) => {
    const client = await pool.connect()

    try {
        const { id } = req.params
        const { userId } = req.body

        await client.query('BEGIN')

        const checkQuery = `
            SELECT obr_id, status 
            FROM obligations
            WHERE obr_id = $1
        `
        const checkResult = await client.query(checkQuery, [id])

        if (checkResult.rows.length === 0) {
            await client.query('ROLLBACK')
            return res.status(404).json({
                success: false,
                message: 'Obligation not found',
            })
        }

        const updateQuery = `
            UPDATE obligations
            SET status = 0,
                verified_by_id = NULL,
                verified_at = NULL,
                returned_by_id = $2,
                returned_at = CURRENT_TIMESTAMP
            WHERE obr_id = $1
            RETURNING *
        `
        const updateResult = await client.query(updateQuery, [id, userId || null])

        await client.query('COMMIT')

        res.json({
            success: true,
            message: 'Returned for verification successfully',
            data: updateResult.rows[0],
        })
    } catch (error) {
        await client.query('ROLLBACK')
        console.error('Error returning for verification:', error)

        res.status(500).json({
            success: false,
            message: 'Failed to return obligation for verification',
            error: error.message,
        })
    } finally {
        client.release()
    }
})

export default router
