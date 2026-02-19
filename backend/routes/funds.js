import express from 'express'
import { pool } from '../db.js'

const router = express.Router()

// Get all funds
router.get('/', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM public.funds ORDER BY created_at DESC')
        res.json(result.rows)
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

// Create new fund
router.post('/', async (req, res) => {
    const { fund_name, total_budget_amount, fund_type } = req.body
    try {
        // Validate required fields
        if (!fund_name) {
            return res.status(400).json({ error: 'Fund name is required' })
        }
        if (total_budget_amount === undefined || total_budget_amount === null) {
            return res.status(400).json({ error: 'Total budget amount is required' })
        }

        const result = await pool.query('INSERT INTO public.funds (fund_name, total_budget_amount, fund_type) VALUES ($1, $2, $3) RETURNING *', [fund_name, total_budget_amount, fund_type])
        res.status(201).json(result.rows[0])
    } catch (err) {
        console.error('Error creating fund:', err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

// Update fund
router.put('/:id', async (req, res) => {
    const { id } = req.params
    const { fund_name, total_budget_amount, fund_type } = req.body
    try {
        const result = await pool.query('UPDATE public.funds SET fund_name = $1, total_budget_amount = $2, fund_type = $3 WHERE fund_id = $4 RETURNING *', [fund_name, total_budget_amount, fund_type, id])
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Fund not found' })
        }
        res.json(result.rows[0])
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

// Delete fund
router.delete('/:id', async (req, res) => {
    const { id } = req.params
    try {
        const result = await pool.query('DELETE FROM public.funds WHERE fund_id = $1 RETURNING *', [id])
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Fund not found' })
        }
        res.json({ message: 'Fund deleted successfully', fund: result.rows[0] })
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

export default router
