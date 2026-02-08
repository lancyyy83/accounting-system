import express from 'express'
import { pool } from '../index.js'

const router = express.Router()

// Get all user logs with user details
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                ul.log_id,
                ul.user_id,
                ul.logintime,
                ul.logouttime,
                u.username,
                u.first_name,
                u.last_name,
                u.email
            FROM public.userlogs ul
            JOIN public.users u ON ul.user_id = u.user_id
            ORDER BY ul.logintime DESC
        `)
        res.json(result.rows)
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

// Create new login log
router.post('/', async (req, res) => {
    const { user_id } = req.body
    try {
        const result = await pool.query('INSERT INTO public.userlogs (user_id) VALUES ($1) RETURNING *', [user_id])
        res.status(201).json(result.rows[0])
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

// Update logout time
router.put('/:id', async (req, res) => {
    const { id } = req.params
    try {
        const result = await pool.query('UPDATE public.userlogs SET logouttime = CURRENT_TIMESTAMP WHERE log_id = $1 RETURNING *', [id])
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Log not found' })
        }
        res.json(result.rows[0])
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

export default router
