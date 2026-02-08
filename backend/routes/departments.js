import express from 'express'
import { pool } from '../index.js'

const router = express.Router()

// Get all departments
router.get('/', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM public.departments ORDER BY created_at DESC')
        res.json(result.rows)
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

// Create new department
router.post('/', async (req, res) => {
    const { dept_name, status } = req.body
    try {
        // Validate required fields
        if (!dept_name) {
            return res.status(400).json({ error: 'Department name is required' })
        }

        // Generate department ID (DEPT-XXXX format with auto-increment)
        // Get the max existing dept_id number to ensure proper incrementing
        const maxIdResult = await pool.query("SELECT dept_id FROM public.departments WHERE dept_id LIKE 'DEPT-%' ORDER BY dept_id DESC LIMIT 1")

        let nextNumber = 1
        if (maxIdResult.rows.length > 0) {
            const lastId = maxIdResult.rows[0].dept_id
            const lastNumber = parseInt(lastId.split('-')[1])
            nextNumber = lastNumber + 1
        }

        const dept_id = `DEPT-${nextNumber.toString().padStart(4, '0')}`

        console.log('Generated dept_id:', dept_id)

        const result = await pool.query('INSERT INTO public.departments (dept_id, dept_name, status) VALUES ($1, $2, $3) RETURNING *', [dept_id, dept_name, status])
        res.status(201).json(result.rows[0])
    } catch (err) {
        console.error('Error creating department:', err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

// Update department
router.put('/:id', async (req, res) => {
    const { id } = req.params
    const { dept_name, status } = req.body
    try {
        const result = await pool.query('UPDATE public.departments SET dept_name = $1, status = $2 WHERE dept_id = $3 RETURNING *', [dept_name, status, id])
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Department not found' })
        }
        res.json(result.rows[0])
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

export default router
