import express from 'express'
import { pool } from '../db.js'

const router = express.Router()

// Get organization hierarchy (The user's specific query)
router.get('/hierarchy', async (req, res) => {
    try {
        const query = `
            SELECT
                m.member_id,
                m.full_name,
                m.position_title,
                m.signatory_role,
                h.reports_to_member_id
            FROM org_members m
            LEFT JOIN org_hierarchy h ON h.member_id = m.member_id
            ORDER BY h.reports_to_member_id NULLS FIRST;
        `
        const result = await pool.query(query)
        res.json(result.rows)
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

// Get all org members
router.get('/members', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM public.org_members ORDER BY signatory_role DESC, created_at DESC')
        res.json(result.rows)
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

// Get all positions
router.get('/positions', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM public.positions ORDER BY level ASC')
        res.json(result.rows)
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

// Create new org member and set hierarchy in one go
router.post('/members-with-hierarchy', async (req, res) => {
    const { full_name, position_title, signatory_role, reports_to_member_id } = req.body
    const client = await pool.connect()
    try {
        await client.query('BEGIN')

        // 1. Insert into org_members
        const memberResult = await client.query('INSERT INTO public.org_members (full_name, position_title, signatory_role, status) VALUES ($1, $2, $3, $4) RETURNING *', [full_name, position_title, signatory_role || null, 1])
        const newMember = memberResult.rows[0]

        // 2. Insert into org_hierarchy
        await client.query('INSERT INTO public.org_hierarchy (member_id, reports_to_member_id, effective_date) VALUES ($1, $2, $3)', [newMember.member_id, reports_to_member_id || null, new Date()])

        await client.query('COMMIT')
        res.status(201).json(newMember)
    } catch (err) {
        await client.query('ROLLBACK')
        console.error(err)
        res.status(500).json({ error: 'Database error', details: err.message })
    } finally {
        client.release()
    }
})

// Update org member and hierarchy
router.put('/members/:id', async (req, res) => {
    const { id } = req.params
    const { full_name, position_title, signatory_role, reports_to_member_id } = req.body
    const client = await pool.connect()
    try {
        await client.query('BEGIN')

        // 1. Update org_members
        await client.query('UPDATE public.org_members SET full_name = $1, position_title = $2, signatory_role = $3 WHERE member_id = $4', [full_name, position_title, signatory_role || null, id])

        // 2. Update hierarchy
        // Check if hierarchy record exists
        const hCheck = await client.query('SELECT * FROM org_hierarchy WHERE member_id = $1', [id])
        if (hCheck.rows.length > 0) {
            await client.query('UPDATE org_hierarchy SET reports_to_member_id = $1 WHERE member_id = $2', [reports_to_member_id || null, id])
        } else {
            await client.query('INSERT INTO org_hierarchy (member_id, reports_to_member_id, effective_date) VALUES ($1, $2, $3)', [id, reports_to_member_id || null, new Date()])
        }

        await client.query('COMMIT')
        res.json({ message: 'Member updated successfully' })
    } catch (err) {
        await client.query('ROLLBACK')
        console.error(err)
        res.status(500).json({ error: 'Database error', details: err.message })
    } finally {
        client.release()
    }
})

// Delete org member (and their hierarchy)
router.delete('/members/:id', async (req, res) => {
    const { id } = req.params
    const client = await pool.connect()
    try {
        await client.query('BEGIN')

        // 1. Delete from hierarchy first (Foreign key constraint)
        await client.query('DELETE FROM org_hierarchy WHERE member_id = $1 OR reports_to_member_id = $1', [id])

        // 2. Delete from members
        await client.query('DELETE FROM org_members WHERE member_id = $1', [id])

        await client.query('COMMIT')
        res.json({ message: 'Member deleted successfully' })
    } catch (err) {
        await client.query('ROLLBACK')
        console.error(err)
        res.status(500).json({ error: 'Database error', details: err.message })
    } finally {
        client.release()
    }
})

export default router
