import express from 'express'
import { pool } from '../db.js'

const router = express.Router()

// Get organization hierarchy (The user's specific query)
router.get('/hierarchy', async (req, res) => {
    try {
        const query = `
            SELECT
                m.member_id,
                CASE 
                    WHEN m.user_id IS NOT NULL THEN (u.first_name || ' ' || u.last_name)
                    ELSE m.full_name 
                END as full_name,
                CASE 
                    WHEN m.user_id IS NOT NULL THEN u.designation
                    ELSE m.position_title 
                END as position_title,
                CASE 
                    WHEN m.user_id IS NOT NULL THEN u.status
                    ELSE m.status 
                END as status,
                CASE 
                    WHEN m.user_id IS NOT NULL THEN u.branch_id
                    ELSE m.branch_id 
                END as branch_id,
                CASE 
                    WHEN m.user_id IS NOT NULL THEN u.dept_id
                    ELSE NULL 
                END as dept_id,
                m.user_id,
                h.reports_to_member_id,
                CASE 
                    WHEN m.member_id = b.section_a THEN 'section_a'
                    WHEN m.member_id = b.section_b THEN 'section_b'
                    WHEN m.member_id = b.section_c THEN 'section_c'
                    ELSE NULL
                END as signatory_type
            FROM org_members m
            LEFT JOIN org_hierarchy h ON h.member_id = m.member_id
            LEFT JOIN users u ON m.user_id = u.user_id
            LEFT JOIN branches b ON m.branch_id = b.branch_id OR u.branch_id = b.branch_id
            ORDER BY full_name ASC;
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
        const query = `
            SELECT 
                m.member_id,
                m.branch_id,
                m.user_id,
                m.status,
                m.created_at,
                CASE 
                    WHEN m.user_id IS NOT NULL THEN (u.first_name || ' ' || u.last_name)
                    ELSE m.full_name 
                END as full_name,
                CASE 
                    WHEN m.user_id IS NOT NULL THEN u.designation
                    ELSE m.position_title 
                END as position_title,
                u.email,
                u.username,
                b.branch_name,
                CASE 
                    WHEN m.member_id = b.section_a THEN 'section_a'
                    WHEN m.member_id = b.section_b THEN 'section_b'
                    WHEN m.member_id = b.section_c THEN 'section_c'
                    ELSE NULL
                END as signatory_type
            FROM public.org_members m
            LEFT JOIN public.users u ON m.user_id = u.user_id
            LEFT JOIN public.branches b ON m.branch_id = b.branch_id OR u.branch_id = b.branch_id
            ORDER BY full_name ASC
        `
        const result = await pool.query(query)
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
    const { full_name, position_title, reports_to_member_id, branch_id, user_id, signatory_type } = req.body
    const client = await pool.connect()
    try {
        await client.query('BEGIN')

        // If user_id is provided, redundant fields in org_members should be null
        const m_full_name = user_id ? null : full_name
        const m_position_title = user_id ? null : position_title
        const m_branch_id = user_id ? null : branch_id
        const m_status = 1 // Default to active for new positions

        // 1. Insert into org_members
        const memberResult = await client.query(
            'INSERT INTO public.org_members (full_name, position_title, branch_id, user_id, status) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [m_full_name, m_position_title, m_branch_id || null, user_id || null, m_status]
        )
        const newMember = memberResult.rows[0]

        // 1.5 Handle Signatory Assignment
        const effectiveBranchId = branch_id || (user_id ? await client.query('SELECT branch_id FROM users WHERE user_id = $1', [user_id]).then(r => r.rows[0]?.branch_id) : null)
        
        if (effectiveBranchId && signatory_type) {
            await client.query(
                `UPDATE public.branches SET ${signatory_type} = $1 WHERE branch_id = $2`,
                [newMember.member_id, effectiveBranchId]
            )
        }

        // 2. If a user is linked, sync the designation back to the user (per previous requirement)
        if (user_id && position_title) {
            await client.query('UPDATE public.users SET designation = $1 WHERE user_id = $2', [position_title, user_id])
        }

        // 3. Insert into org_hierarchy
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
    const { full_name, position_title, reports_to_member_id, branch_id, user_id, signatory_type, status } = req.body
    const client = await pool.connect()
    try {
        await client.query('BEGIN')

        // If user_id is provided, redundant fields in org_members should be null
        const m_full_name = user_id ? null : full_name
        const m_position_title = user_id ? null : position_title
        const m_branch_id = user_id ? null : branch_id

        // 1. Update org_members
        await client.query(
            'UPDATE public.org_members SET full_name = $1, position_title = $2, branch_id = $3, user_id = $4, status = $5 WHERE member_id = $6',
            [m_full_name, m_position_title, m_branch_id || null, user_id || null, status ?? 1, id]
        )

        // Sync status with user if linked
        if (user_id) {
            await client.query('UPDATE public.users SET status = $1 WHERE user_id = $2', [status ?? 1, user_id])
        }

        // If making inactive, also remove them as a supervisor for others
        if (Number(status) === 0) {
            await client.query('UPDATE public.org_hierarchy SET reports_to_member_id = NULL WHERE reports_to_member_id = $1', [id])
        }

        // 1.5 Handle Signatory Update
        // First, clear this member from any signatory roles in any branch
        await client.query(
            `UPDATE public.branches 
             SET section_a = CASE WHEN section_a = $1 THEN NULL ELSE section_a END,
                 section_b = CASE WHEN section_b = $1 THEN NULL ELSE section_b END,
                 section_c = CASE WHEN section_c = $1 THEN NULL ELSE section_c END`,
            [id]
        )

        // Then, if a signatory type and branch are provided, assign them
        // We need the effective branch_id (even if user_id is provided)
        const effectiveBranchId = branch_id || (user_id ? await client.query('SELECT branch_id FROM users WHERE user_id = $1', [user_id]).then(r => r.rows[0]?.branch_id) : null)
        
        if (effectiveBranchId && signatory_type) {
            await client.query(
                `UPDATE public.branches SET ${signatory_type} = $1 WHERE branch_id = $2`,
                [id, effectiveBranchId]
            )
        }

        // 2. If a user is linked, sync the designation back to the user
        if (user_id && position_title) {
            await client.query('UPDATE public.users SET designation = $1 WHERE user_id = $2', [position_title, user_id])
        }

        // 3. Update hierarchy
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

        // 1.5 Clear from branch signatories
        await client.query(
            `UPDATE public.branches 
             SET section_a = CASE WHEN section_a = $1 THEN NULL ELSE section_a END,
                 section_b = CASE WHEN section_b = $1 THEN NULL ELSE section_b END,
                 section_c = CASE WHEN section_c = $1 THEN NULL ELSE section_c END`,
            [id]
        )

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
