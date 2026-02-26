import express from 'express'
import { pool } from '../db.js'

const router = express.Router()

// Get all budget allocations
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT ba.*, f.fund_name, d.dept_name 
            FROM public.budget_alotments ba
            JOIN public.funds f ON ba.fund_id = f.fund_id
            JOIN public.departments d ON ba.dept_id = d.dept_id
            ORDER BY f.fund_name ASC, d.dept_name ASC
        `)
        res.json(result.rows)
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

// Get budget allocations by fund_id
router.get('/fund/:fund_id', async (req, res) => {
    const { fund_id } = req.params
    try {
        const result = await pool.query(
            `
            SELECT ba.*, f.fund_name, d.dept_name 
            FROM public.budget_alotments ba
            JOIN public.funds f ON ba.fund_id = f.fund_id
            JOIN public.departments d ON ba.dept_id = d.dept_id
            WHERE ba.fund_id = $1
            ORDER BY ba.created_at DESC
        `,
            [fund_id],
        )
        res.json(result.rows)
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

// Get budget allocations by department_id
router.get('/department/:dept_id', async (req, res) => {
    const { dept_id } = req.params
    try {
        const result = await pool.query(
            `
            SELECT ba.*, f.fund_name, d.dept_name 
            FROM public.budget_alotments ba
            JOIN public.funds f ON ba.fund_id = f.fund_id
            JOIN public.departments d ON ba.dept_id = d.dept_id
            WHERE ba.dept_id = $1
            ORDER BY ba.created_at DESC
        `,
            [dept_id],
        )
        res.json(result.rows)
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

// Create new budget allocation
router.post('/', async (req, res) => {
    const { fund_id, dept_id, allocated_amount, start_date, end_date } = req.body
    try {
        // Validate required fields
        if (!fund_id) {
            return res.status(400).json({ error: 'Fund ID is required' })
        }
        if (!dept_id) {
            return res.status(400).json({ error: 'Department ID is required' })
        }
        if (allocated_amount === undefined || allocated_amount === null) {
            return res.status(400).json({ error: 'Allocated amount is required' })
        }
        if (!start_date) {
            return res.status(400).json({ error: 'Start date is required' })
        }
        if (!end_date) {
            return res.status(400).json({ error: 'End date is required' })
        }

        const result = await pool.query('INSERT INTO public.budget_alotments (fund_id, dept_id, allocated_amount, start_date, end_date) VALUES ($1, $2, $3, $4, $5) RETURNING *', [fund_id, dept_id, allocated_amount, start_date, end_date])
        res.status(201).json(result.rows[0])
    } catch (err) {
        console.error('Error creating budget allocation:', err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

// Update budget allocation
router.put('/:id', async (req, res) => {
    const { id } = req.params
    const { fund_id, dept_id, allocated_amount, start_date, end_date } = req.body
    try {
        const result = await pool.query('UPDATE public.budget_alotments SET fund_id = $1, dept_id = $2, allocated_amount = $3, start_date = $4, end_date = $5 WHERE id = $6 RETURNING *', [fund_id, dept_id, allocated_amount, start_date, end_date, id])
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Budget allocation not found' })
        }
        res.json(result.rows[0])
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

// Delete budget allocation
router.delete('/:id', async (req, res) => {
    const { id } = req.params
    try {
        const result = await pool.query('DELETE FROM public.budget_alotments WHERE id = $1 RETURNING *', [id])
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Budget allocation not found' })
        }
        res.json({ message: 'Budget allocation deleted successfully', allocation: result.rows[0] })
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

export default router
