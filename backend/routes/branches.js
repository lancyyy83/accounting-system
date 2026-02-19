import express from 'express'
import { pool } from '../db.js'

const router = express.Router()

// Get all branches
router.get('/', async (req, res) => {
    try {
        const query = `
            SELECT b.*, u.first_name, u.last_name 
            FROM public.branches b
            LEFT JOIN public.users u ON b.created_by = u.user_id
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
    const { branch_name, region, status, created_by } = req.body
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

        const result = await pool.query('INSERT INTO public.branches (branch_id, branch_name, region, status, created_by, created_at) VALUES ($1, $2, $3, $4, $5, NOW()) RETURNING *', [branch_id, branch_name, region, status || 1, created_by])
        res.status(201).json(result.rows[0])
    } catch (err) {
        console.error('Error creating branch:', err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

// Update branch
router.put('/:id', async (req, res) => {
    const { id } = req.params
    const { branch_name, region, status } = req.body
    try {
        const result = await pool.query('UPDATE public.branches SET branch_name = $1, region = $2, status = $3 WHERE branch_id = $4 RETURNING *', [branch_name, region, status, id])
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
