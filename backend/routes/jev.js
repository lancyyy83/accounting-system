import express from 'express'
import { pool } from '../index.js'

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
                jev_id, debit, credit
            ) VALUES ($1, $2, $3)
            RETURNING *
        `

        const lineValues = [jevId, debit || 0, credit || 0]
        await client.query(lineQuery, lineValues)

        // Update obligation status to 4 (JEV Created)
        const updateObligationQuery = `
            UPDATE obligations
            SET status = 4
            WHERE obr_id = $1
        `
        await client.query(updateObligationQuery, [obrId])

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
                u.username as created_by
            FROM jev_headers jh
            LEFT JOIN obligations o ON jh.obr_id = o.obr_id
            LEFT JOIN users u ON jh.created_by_id = u.user_id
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
                u.username as created_by
            FROM jev_headers jh
            LEFT JOIN obligations o ON jh.obr_id = o.obr_id
            LEFT JOIN users u ON jh.created_by_id = u.user_id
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
            SET status = 1, verified_by_id = $2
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
        const updateQuery = `
            UPDATE jev_headers
            SET status = 3, approved_by_id = $2
            WHERE jev_id = $1
            RETURNING *
        `
        const result = await client.query(updateQuery, [id, userId || null])
        await client.query('COMMIT')
        res.json({ success: true, message: 'JEV approved successfully', data: result.rows[0] })
    } catch (error) {
        await client.query('ROLLBACK')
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
        await client.query('BEGIN')
        const updateQuery = `
            UPDATE jev_headers
            SET status = 0, verified_by_id = NULL
            WHERE jev_id = $1
            RETURNING *
        `
        const result = await client.query(updateQuery, [id])
        await client.query('COMMIT')
        res.json({ success: true, message: 'JEV returned for verification', data: result.rows[0] })
    } catch (error) {
        await client.query('ROLLBACK')
        res.status(500).json({ success: false, error: error.message })
    } finally {
        client.release()
    }
})

export default router
