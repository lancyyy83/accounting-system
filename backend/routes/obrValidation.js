import express from 'express'
import { pool } from '../db.js'

const router = express.Router()

// Get all validation settings
router.get('/', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM obr_validation_settings ORDER BY id ASC')
        res.json(result.rows)
    } catch (error) {
        console.error('Error fetching OBR validation settings:', error)
        res.status(500).json({ error: error.message })
    }
})

// Update validation setting
router.put('/:id', async (req, res) => {
    const { id } = req.params
    const { is_enabled, rule_value, error_message } = req.body
    try {
        const query = `
            UPDATE obr_validation_settings 
            SET is_enabled = $1, rule_value = $2, error_message = $3, updated_at = CURRENT_TIMESTAMP
            WHERE id = $4
            RETURNING *
        `
        const result = await pool.query(query, [is_enabled, rule_value, error_message, id])
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Setting not found' })
        }
        res.json(result.rows[0])
    } catch (error) {
        console.error('Error updating OBR validation setting:', error)
        res.status(500).json({ error: error.message })
    }
})

export default router
