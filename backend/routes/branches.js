import express from 'express'
import { pool } from '../db.js'

const router = express.Router()

// Get all branches
router.get('/', async (req, res) => {
    try {
        const query = `
            SELECT 
                b.*, 
                u.first_name, 
                u.last_name,
                COALESCE(u_a.first_name || ' ' || u_a.last_name, m_a.full_name) as section_a_name,
                COALESCE(u_b.first_name || ' ' || u_b.last_name, m_b.full_name) as section_b_name,
                COALESCE(u_c.first_name || ' ' || u_c.last_name, m_c.full_name) as section_c_name
            FROM public.branches b
            LEFT JOIN public.users u ON b.created_by = u.user_id
            LEFT JOIN public.org_members m_a ON b.section_a = m_a.member_id
            LEFT JOIN public.users u_a ON m_a.user_id = u_a.user_id
            LEFT JOIN public.org_members m_b ON b.section_b = m_b.member_id
            LEFT JOIN public.users u_b ON m_b.user_id = u_b.user_id
            LEFT JOIN public.org_members m_c ON b.section_c = m_c.member_id
            LEFT JOIN public.users u_c ON m_c.user_id = u_c.user_id
            ORDER BY b.created_at DESC
        `
        const result = await pool.query(query)
        res.json(result.rows)
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

// Create new branch
router.post('/', async (req, res) => {
    const { branch_name, region, status, created_by, section_a, section_b, section_c } = req.body
    try {
        if (!branch_name) {
            return res.status(400).json({ error: 'Branch name is required' })
        }

        // Generate branch ID (BR-XXX format)
        const maxIdResult = await pool.query("SELECT branch_id FROM public.branches WHERE branch_id LIKE 'BR-%' ORDER BY branch_id DESC LIMIT 1")

        let nextNumber = 1
        if (maxIdResult.rows.length > 0) {
            const lastId = maxIdResult.rows[0].branch_id
            const lastNumber = parseInt(lastId.split('-')[1])
            if (!isNaN(lastNumber)) {
                nextNumber = lastNumber + 1
            }
        }

        const branch_id = `BR-${nextNumber.toString().padStart(3, '0')}`

        const result = await pool.query(
            'INSERT INTO public.branches (branch_id, branch_name, region, status, created_by, section_a, section_b, section_c, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW()) RETURNING *', 
            [branch_id, branch_name, region, status || 1, created_by, section_a || null, section_b || null, section_c || null]
        )
        res.status(201).json(result.rows[0])
    } catch (err) {
        console.error('Error creating branch:', err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

// Update branch
router.put('/:id', async (req, res) => {
    const { id } = req.params
    const { branch_name, region, status, section_a, section_b, section_c } = req.body
    try {
        const result = await pool.query(
            'UPDATE public.branches SET branch_name = $1, region = $2, status = $3, section_a = $4, section_b = $5, section_c = $6 WHERE branch_id = $7 RETURNING *', 
            [branch_name, region, status, section_a || null, section_b || null, section_c || null, id]
        )
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Branch not found' })
        }
        res.json(result.rows[0])
    } catch (err) {
        console.error('Error updating branch:', err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

// Delete branch
router.delete('/:id', async (req, res) => {
    const { id } = req.params
    try {
        const result = await pool.query('DELETE FROM public.branches WHERE branch_id = $1 RETURNING *', [id])
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Branch not found' })
        }
        res.json({ message: 'Branch deleted successfully' })
    } catch (err) {
        console.error('Error deleting branch:', err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

// Get funds by branch
router.get('/:id/funds', async (req, res) => {
    const { id } = req.params
    try {
        const query = `
            SELECT * FROM public.funds 
            WHERE branch_id = $1 
            ORDER BY fund_name ASC
        `
        const result = await pool.query(query, [id])
        res.json(result.rows)
    } catch (err) {
        console.error('Error fetching funds by branch:', err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

export default router
