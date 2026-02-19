import express from 'express'
import { pool } from '../db.js'

const router = express.Router()

// Get next JEV ID
router.get('/next-jev-id', async (req, res) => {
    try {
        const query = `
            SELECT jev_id FROM jev_headers 
            WHERE jev_id LIKE 'JEV-%'
            ORDER BY created_at DESC 
            LIMIT 1
        `
        const result = await pool.query(query)

        let nextNumber = 1
        if (result.rows.length > 0) {
            const lastJevId = result.rows[0].jev_id
            const match = lastJevId.match(/JEV-(\d{4})-(\d{4})/)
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
        const jevId = `JEV-${year}-${String(nextNumber).padStart(4, '0')}`

        res.json({ jevId })
    } catch (error) {
        console.error('Error generating JEV ID:', error)
        res.status(500).json({ error: error.message })
    }
})

// Create new JEV
router.post('/', async (req, res) => {
    const client = await pool.connect()

    try {
        await client.query('BEGIN')

        const { obrId, jevDate, comments, createdById, debit, credit } = req.body

        // Validate required fields
        if (!createdById) {
            return res.status(400).json({
                success: false,
                message: 'User authentication required',
            })
        }

        if (!obrId) {
            return res.status(400).json({
                success: false,
                message: 'OBR ID is required',
            })
        }

        // Get next JEV ID
        const jevIdQuery = `
            SELECT jev_id FROM jev_headers 
            WHERE jev_id LIKE 'JEV-%'
            ORDER BY created_at DESC 
            LIMIT 1
        `
        const jevIdResult = await client.query(jevIdQuery)

        let nextNumber = 1
        if (jevIdResult.rows.length > 0) {
            const lastJevId = jevIdResult.rows[0].jev_id
            const match = lastJevId.match(/JEV-(\d{4})-(\d{4})/)
            if (match) {
                const year = new Date().getFullYear()
                const lastYear = parseInt(match[1])
                const lastNum = parseInt(match[2])

                if (year === lastYear) {
                    nextNumber = lastNum + 1
                }
            }
        }

        const year = new Date().getFullYear()
        const jevId = `JEV-${year}-${String(nextNumber).padStart(4, '0')}`

        // Insert into jev_headers
        const headerQuery = `
            INSERT INTO jev_headers (
                jev_id, obr_id, jev_date, comments, created_by_id, status
            ) VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *
        `

        const headerValues = [jevId, obrId, jevDate, comments, createdById, 0]
        const headerResult = await client.query(headerQuery, headerValues)

        // Insert into jev_lines
        const lineQuery = `
            INSERT INTO jev_lines (
                jev_id, debit, credit, credit_status
            ) VALUES ($1, $2, $3, $4)
            RETURNING *
        `

        const creditAmount = credit || 0
        const creditStatus = creditAmount > 0 ? false : true

        const lineValues = [jevId, debit || 0, creditAmount, creditStatus]
        await client.query(lineQuery, lineValues)

        await client.query('COMMIT')

        res.status(201).json({
            success: true,
            message: 'JEV created successfully',
            jevId: jevId,
            data: headerResult.rows[0],
        })
    } catch (error) {
        await client.query('ROLLBACK')
        console.error('Error creating JEV:', error)
        res.status(500).json({
            success: false,
            message: 'Failed to create JEV',
            error: error.message,
        })
    } finally {
        client.release()
    }
})

// Get all JEVs
router.get('/', async (req, res) => {
    try {
        const query = `
            SELECT 
                jh.*,
                o.obr_id,
                o.payee,
                o.amount as obr_amount,
                u1.username as created_by,
                u2.username as verified_by,
                u3.username as approved_by,
                u4.username as rejected_by
            FROM jev_headers jh
            LEFT JOIN obligations o ON jh.obr_id = o.obr_id
            LEFT JOIN users u1 ON jh.created_by_id = u1.user_id
            LEFT JOIN users u2 ON jh.verified_by_id = u2.user_id
            LEFT JOIN users u3 ON jh.approved_by_id = u3.user_id
            LEFT JOIN users u4 ON jh.rejected_by_id = u4.user_id
            ORDER BY jh.created_at DESC
        `

        const result = await pool.query(query)
        res.json(result.rows)
    } catch (error) {
        console.error('Error fetching JEVs:', error)
        res.status(500).json({ error: error.message })
    }
})

// Get JEV by ID with lines
router.get('/:jevId', async (req, res) => {
    try {
        const { jevId } = req.params

        // Get JEV header
        const headerQuery = `
            SELECT 
                jh.*,
                o.obr_id,
                o.payee,
                o.amount as obr_amount,
                u1.username as created_by,
                u2.username as verified_by,
                u3.username as approved_by,
                u4.username as rejected_by
            FROM jev_headers jh
            LEFT JOIN obligations o ON jh.obr_id = o.obr_id
            LEFT JOIN users u1 ON jh.created_by_id = u1.user_id
            LEFT JOIN users u2 ON jh.verified_by_id = u2.user_id
            LEFT JOIN users u3 ON jh.approved_by_id = u3.user_id
            LEFT JOIN users u4 ON jh.rejected_by_id = u4.user_id
            WHERE jh.jev_id = $1
        `

        const headerResult = await pool.query(headerQuery, [jevId])

        if (headerResult.rows.length === 0) {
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
            ...headerResult.rows[0],
            lines: linesResult.rows,
        }

        res.json(response)
    } catch (error) {
        console.error('Error fetching JEV:', error)
        res.status(500).json({ error: error.message })
    }
})

// Move JEV to Final Approval
router.put('/:id/move-final', async (req, res) => {
    const client = await pool.connect()
    try {
        const { id } = req.params
        const { userId } = req.body
        await client.query('BEGIN')
        const updateQuery = `
            UPDATE jev_headers
            SET status = 1, verified_by_id = $2, verified_at = CURRENT_TIMESTAMP
            WHERE jev_id = $1
            RETURNING *
        `
        const result = await client.query(updateQuery, [id, userId || null])
        await client.query('COMMIT')
        res.json({ success: true, message: 'JEV moved to final approval', data: result.rows[0] })
    } catch (error) {
        await client.query('ROLLBACK')
        res.status(500).json({ success: false, error: error.message })
    } finally {
        client.release()
    }
})

// Approve JEV
router.put('/:id/approve', async (req, res) => {
    const client = await pool.connect()
    try {
        const { id } = req.params
        const { userId } = req.body
        await client.query('BEGIN')

        // 1. Get JEV info and line amounts
        const jevQuery = `
            SELECT jh.obr_id, jh.status, SUM(COALESCE(jl.debit, 0) + COALESCE(jl.credit, 0)) as total_amount
            FROM jev_headers jh
            JOIN jev_lines jl ON jh.jev_id = jl.jev_id
            WHERE jh.jev_id = $1
            GROUP BY jh.obr_id, jh.status
        `
        const jevResult = await client.query(jevQuery, [id])

        if (jevResult.rows.length === 0) {
            await client.query('ROLLBACK')
            return res.status(404).json({ success: false, message: 'JEV not found or has no lines' })
        }

        const { obr_id, total_amount, status: currentStatus } = jevResult.rows[0]

        // 2. Only deduct if it wasn't already approved
        if (currentStatus !== 3) {
            const obligationBalanceQuery = `
                SELECT remaining_balance, amount 
                FROM obligations 
                WHERE obr_id = $1
            `
            const balanceResult = await client.query(obligationBalanceQuery, [obr_id])

            if (balanceResult.rows.length > 0) {
                const dbBalance = balanceResult.rows[0].remaining_balance
                const dbAmount = balanceResult.rows[0].amount

                const currentBalance = dbBalance !== null ? parseFloat(dbBalance) : parseFloat(dbAmount) || 0
                const newBalance = Math.max(0, currentBalance - parseFloat(total_amount))

                // Update obligation balance and status (set to 4/Closed if balance is 0)
                const updateObligationQuery = `
                    UPDATE obligations
                    SET remaining_balance = $1,
                        status = CASE WHEN $1::numeric = 0 THEN 4 ELSE status END
                    WHERE obr_id = $2
                `
                await client.query(updateObligationQuery, [newBalance, obr_id])
            }
        }

        // 3. Update JEV status to 3
        const updateQuery = `
            UPDATE jev_headers
            SET status = 3, approved_by_id = $2, approved_at = CURRENT_TIMESTAMP
            WHERE jev_id = $1
            RETURNING *
        `
        const result = await client.query(updateQuery, [id, userId || null])

        await client.query('COMMIT')
        res.json({ success: true, message: 'JEV approved and OBR balance updated', data: result.rows[0] })
    } catch (error) {
        await client.query('ROLLBACK')
        console.error('Error approving JEV:', error)
        res.status(500).json({ success: false, error: error.message })
    } finally {
        client.release()
    }
})

// Reject JEV
router.put('/:id/reject', async (req, res) => {
    const client = await pool.connect()
    try {
        const { id } = req.params
        const { userId, rejectMsg } = req.body
        await client.query('BEGIN')

        // 1. Get JEV info to check status and find OBR
        const jevQuery = `
            SELECT jh.obr_id, jh.status, SUM(COALESCE(jl.debit, 0) + COALESCE(jl.credit, 0)) as total_amount
            FROM jev_headers jh
            JOIN jev_lines jl ON jh.jev_id = jl.jev_id
            WHERE jh.jev_id = $1
            GROUP BY jh.obr_id, jh.status
        `
        const jevResult = await client.query(jevQuery, [id])

        if (jevResult.rows.length === 0) {
            await client.query('ROLLBACK')
            return res.status(404).json({ success: false, message: 'JEV not found or has no lines' })
        }

        const { obr_id, total_amount, status: currentStatus } = jevResult.rows[0]

        // 2. Only restore balance if the JEV was already approved (status 3)
        // Note: Rejection usually happens while status is 1 (Verified/Queue),
        // so deduction hasn't happened yet.
        if (currentStatus === 3) {
            const updateObligationQuery = `
                UPDATE obligations
                SET remaining_balance = remaining_balance + $1,
                    status = 3
                WHERE obr_id = $2
            `
            await client.query(updateObligationQuery, [total_amount, obr_id])
        }

        // 3. Update JEV status to 2 (Rejected)
        const updateJevQuery = `
            UPDATE jev_headers
            SET status = 2, rejected_by_id = $2, rejected_at = CURRENT_TIMESTAMP, reject_msg = $3
            WHERE jev_id = $1
            RETURNING *
        `
        const result = await client.query(updateJevQuery, [id, userId || null, rejectMsg || null])

        await client.query('COMMIT')
        res.json({ success: true, message: 'JEV rejected successfully', data: result.rows[0] })
    } catch (error) {
        await client.query('ROLLBACK')
        console.error('Error rejecting JEV:', error)
        res.status(500).json({ success: false, error: error.message })
    } finally {
        client.release()
    }
})

// Return JEV for verification
router.put('/:id/return-verification', async (req, res) => {
    const client = await pool.connect()
    try {
        const { id } = req.params
        const { userId } = req.body
        await client.query('BEGIN')
        const updateQuery = `
            UPDATE jev_headers
            SET status = 0,
                verified_by_id = NULL,
                verified_at = NULL,
                returned_by_id = $2,
                returned_at = CURRENT_TIMESTAMP
            WHERE jev_id = $1
            RETURNING *
        `
        const result = await client.query(updateQuery, [id, userId || null])
        await client.query('COMMIT')
        res.json({ success: true, message: 'JEV returned for verification', data: result.rows[0] })
    } catch (error) {
        await client.query('ROLLBACK')
        res.status(500).json({ success: false, error: error.message })
    } finally {
        client.release()
    }
})

// Get active liabilities (jev_lines with credit_status = false)
router.get('/liabilities/active', async (req, res) => {
    try {
        const query = `
            SELECT 
                jl.*,
                jh.jev_date,
                jh.obr_id,
                jh.comments as jev_comments,
                o.payee,
                o.purpose,
                o.address,
                o.fund_cluster_code,
                o.mfo_pap,
                o.procurement_type,
                o.amount as obr_amount,
                d.dept_name,
                f.fund_name
            FROM jev_lines jl
            JOIN jev_headers jh ON jl.jev_id = jh.jev_id
            JOIN obligations o ON jh.obr_id = o.obr_id
            JOIN departments d ON o.dept_id = d.dept_id
            LEFT JOIN budget_alotments ba ON o.id = ba.id
            LEFT JOIN funds f ON ba.fund_id = f.fund_id
            WHERE jl.credit_status = false
            AND jh.status IN (3, 4)
            ORDER BY jh.jev_date DESC
        `
        const result = await pool.query(query)
        res.json(result.rows)
    } catch (error) {
        console.error('Error fetching active liabilities:', error)
        res.status(500).json({ error: error.message })
    }
})

// Settle liability (mark credit_status = true)
router.put('/liabilities/settle/:lineId', async (req, res) => {
    try {
        const { lineId } = req.params
        const query = `
            UPDATE jev_lines
            SET credit_status = true
            WHERE line_id = $1
            RETURNING *
        `
        const result = await pool.query(query, [lineId])

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Liability line not found' })
        }

        res.json({ success: true, message: 'Liability marked as paid', data: result.rows[0] })
    } catch (error) {
        console.error('Error settling liability:', error)
        res.status(500).json({ error: error.message })
    }
})

// Get JEVs for Asset Registry (Procurement Type: Goods/Infrastructure)
router.get('/assets/procurement-list', async (req, res) => {
    try {
        const query = `
            SELECT 
                jh.jev_id,
                jh.jev_date,
                jh.comments,
                o.obr_id,
                o.payee,
                o.procurement_type,
                o.purpose,
                o.amount as total_amount,
                d.dept_name
            FROM jev_headers jh
            JOIN obligations o ON jh.obr_id = o.obr_id
            JOIN departments d ON o.dept_id = d.dept_id
            WHERE o.procurement_type IN ('Goods', 'Infrastructure')
            AND jh.status IN (3, 4)
            ORDER BY jh.jev_date DESC
        `
        const result = await pool.query(query)
        res.json(result.rows)
    } catch (error) {
        console.error('Error fetching procurement JEVs:', error)
        res.status(500).json({ error: error.message })
    }
})

export default router
