import express from 'express'
import { pool } from '../db.js'
import bcrypt from 'bcrypt'

const router = express.Router()

const accessPolicy = {
    roles: {
        0: {
            label: 'Admin',
            routes: ['/dashboard', '/budget-monitoring', '/obligation-requests', '/transaction-entry', '/approval-queue', '/asset-registry', '/reports-gallery', '/liabilities', '/general-ledger', '/settings', '/settings/general', '/settings/charts', '/settings/assets-depreciation', '/settings/budget-control', '/settings/work-flow', '/settings/transaction-rules', '/settings/user-management', '/settings/audit-trail', '/settings/user-logs', '/settings/departments'],
            actions: {
                approvalQueue: {
                    canMoveToFinal: true,
                    canApproveFinal: true,
                    canReject: true,
                    canReturnForVerification: true,
                },
                obligationRequest: { canCreate: true },
                transactionEntry: { canCreate: true },
                assetRegistry: { canRegister: true },
                liabilities: { canMarkPaid: true },
                reports: { canGenerate: true },
            },
        },
        1: {
            label: 'Approver',
            routes: ['/dashboard', '/budget-monitoring', '/approval-queue', '/asset-registry', '/reports-gallery', '/liabilities', '/general-ledger', '/settings', '/settings/general', '/settings/charts', '/settings/assets-depreciation', '/settings/budget-control', '/settings/work-flow', '/settings/transaction-rules', '/settings/user-management', '/settings/audit-trail', '/settings/user-logs', '/settings/departments'],
            actions: {
                approvalQueue: {
                    canMoveToFinal: false,
                    canApproveFinal: true,
                    canReject: true,
                    canReturnForVerification: false,
                },
                obligationRequest: { canCreate: false },
                transactionEntry: { canCreate: false },
                assetRegistry: { canRegister: false },
                liabilities: { canMarkPaid: true },
                reports: { canGenerate: true },
            },
        },
        2: {
            label: 'Verifier',
            routes: ['/dashboard', '/budget-monitoring', '/approval-queue', '/asset-registry', '/reports-gallery', '/liabilities', '/general-ledger'],
            actions: {
                approvalQueue: {
                    canMoveToFinal: true,
                    canApproveFinal: false,
                    canReject: false,
                    canReturnForVerification: false,
                },
                obligationRequest: { canCreate: false },
                transactionEntry: { canCreate: false },
                assetRegistry: { canRegister: false },
                liabilities: { canMarkPaid: false },
                reports: { canGenerate: true },
            },
        },
        3: {
            label: 'Encoder',
            routes: ['/dashboard', '/asset-registry', '/obligation-requests', '/transaction-entry', '/reports-gallery', '/general-ledger'],
            actions: {
                approvalQueue: {
                    canMoveToFinal: false,
                    canApproveFinal: false,
                    canReject: false,
                    canReturnForVerification: false,
                },
                obligationRequest: { canCreate: true },
                transactionEntry: { canCreate: true },
                assetRegistry: { canRegister: true },
                liabilities: { canMarkPaid: false },
                reports: { canGenerate: true },
            },
        },
    },
}

router.get('/access-policy', (req, res) => {
    res.json(accessPolicy)
})

// Get all users (exclude password)
router.get('/', async (req, res) => {
    try {
        const query = `
            SELECT u.user_id, u.username, u.email, u.first_name, u.last_name, u.birthdate, 
                   u.access_level, u.designation, u.status, u.sex, u.company_id, u.phone_number, 
                   u.created_at, u.branch_id, u.dept_id,
                   b.branch_name, d.dept_name,
                   m.member_id,
                   h.reports_to_member_id,
                   CASE 
                       WHEN rm.user_id IS NOT NULL THEN (ru.first_name || ' ' || ru.last_name)
                       ELSE rm.full_name 
                   END as reports_to_name
            FROM public.users u
            LEFT JOIN public.branches b ON u.branch_id = b.branch_id
            LEFT JOIN public.departments d ON u.dept_id = d.dept_id
            LEFT JOIN public.org_members m ON u.user_id = m.user_id
            LEFT JOIN public.org_hierarchy h ON m.member_id = h.member_id
            LEFT JOIN public.org_members rm ON h.reports_to_member_id = rm.member_id
            LEFT JOIN public.users ru ON rm.user_id = ru.user_id
            ORDER BY u.first_name ASC, u.last_name ASC
        `
        const result = await pool.query(query)
        res.json(result.rows)
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: 'Database error' })
    }
})

// Get single user by ID
router.get('/:id', async (req, res) => {
    const { id } = req.params
    try {
        const query = `
            SELECT u.user_id, u.username, u.email, u.first_name, u.last_name, u.birthdate, 
                   u.access_level, u.designation, u.status, u.sex, u.company_id, u.phone_number, 
                   u.created_at, u.branch_id, u.dept_id,
                   m.member_id,
                   h.reports_to_member_id,
                   CASE 
                       WHEN m.member_id = b.section_a THEN 'section_a'
                       WHEN m.member_id = b.section_b THEN 'section_b'
                       WHEN m.member_id = b.section_c THEN 'section_c'
                       ELSE NULL
                   END as signatory_type
            FROM public.users u
            LEFT JOIN public.org_members m ON u.user_id = m.user_id
            LEFT JOIN public.org_hierarchy h ON m.member_id = h.member_id
            LEFT JOIN public.branches b ON (u.branch_id = b.branch_id OR m.branch_id = b.branch_id)
            WHERE u.user_id = $1
        `
        const result = await pool.query(query, [id])
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' })
        }
        res.json(result.rows[0])
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: 'Database error' })
    }
})

// Login endpoint
router.post('/login', async (req, res) => {
    const { email, password } = req.body
    try {
        const result = await pool.query('SELECT * FROM public.users WHERE email = $1', [email])

        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Invalid email or password' })
        }

        const user = result.rows[0]
        const isValidPassword = await bcrypt.compare(password, user.password)

        if (!isValidPassword) {
            return res.status(401).json({ error: 'Invalid email or password' })
        }

        // Check if account is active (status must be 1)
        if (Number(user.status) === 2) {
            return res.status(403).json({ error: 'Account is pending approval. Please wait for an administrator to approve your request.' })
        }
        if (Number(user.status) !== 1) {
            return res.status(403).json({ error: 'Account is inactive. Please contact your administrator.' })
        }

        // Don't send password back to client
        const { password: _, ...userWithoutPassword } = user
        res.json({ user: userWithoutPassword, message: 'Login successful' })
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

//Create new user
router.post('/', async (req, res) => {
    const { username, email, first_name, last_name, birthdate, access_level, designation, status, sex, company_id, phone_number, password, branch_id, dept_id, reports_to_member_id } = req.body
    const client = await pool.connect()
    try {
        await client.query('BEGIN')

        // 1. Hash password
        const saltRounds = 10
        const hashedPassword = await bcrypt.hash(password, saltRounds)

        // 2. Insert into users table
        const userResult = await client.query(
            'INSERT INTO public.users (username, email, first_name, last_name, birthdate, access_level, designation, status, sex, company_id, phone_number, password, branch_id, dept_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) RETURNING user_id, username, email, first_name, last_name, birthdate, access_level, designation, status, sex, company_id, phone_number, created_at',
            [username, email, first_name, last_name, birthdate, access_level, designation, status, sex, company_id, phone_number, hashedPassword, branch_id, dept_id]
        )
        const newUser = userResult.rows[0]

        // 3. Insert into org_members table
        // Redundant fields (full_name, position_title, branch_id) are set to NULL 
        // because user_id is NOT NULL. Data will be fetched from users table using JOIN.
        const memberResult = await client.query(
            'INSERT INTO public.org_members (full_name, position_title, status, user_id, branch_id, created_at) VALUES ($1, $2, $3, $4, $5, NOW()) RETURNING member_id',
            [null, null, status, newUser.user_id, null]
        )
        const newMember = memberResult.rows[0]

        // 4. Insert into org_hierarchy table
        await client.query('INSERT INTO public.org_hierarchy (member_id, reports_to_member_id, effective_date, created_at) VALUES ($1, $2, CURRENT_DATE, NOW())', [newMember.member_id, reports_to_member_id || null])

        await client.query('COMMIT')
        res.status(201).json(newUser)
    } catch (err) {
        await client.query('ROLLBACK')
        console.error(err)
        res.status(500).json({ error: 'Database error', details: err.message })
    } finally {
        client.release()
    }
})

// Update user
router.put('/:id', async (req, res) => {
    const { id } = req.params
    const { username, email, first_name, last_name, birthdate, access_level, designation, status, sex, company_id, phone_number, password, branch_id, dept_id, reports_to_member_id, signatory_type } = req.body
    const client = await pool.connect()
    try {
        await client.query('BEGIN')

        let query, params
        if (password && password.trim() !== '') {
            const saltRounds = 10
            const hashedPassword = await bcrypt.hash(password, saltRounds)
            query = 'UPDATE public.users SET username = $1, email = $2, first_name = $3, last_name = $4, birthdate = $5, access_level = $6, designation = $7, status = $8, sex = $9, company_id = $10, phone_number = $11, password = $12, branch_id = $13, dept_id = $14 WHERE user_id = $15 RETURNING *'
            params = [username, email, first_name, last_name, birthdate, access_level, designation, status, sex, company_id, phone_number, hashedPassword, branch_id, dept_id, id]
        } else {
            query = 'UPDATE public.users SET username = $1, email = $2, first_name = $3, last_name = $4, birthdate = $5, access_level = $6, designation = $7, status = $8, sex = $9, company_id = $10, phone_number = $11, branch_id = $12, dept_id = $13 WHERE user_id = $14 RETURNING *'
            params = [username, email, first_name, last_name, birthdate, access_level, designation, status, sex, company_id, phone_number, branch_id, dept_id, id]
        }

        const userResult = await client.query(query, params)
        if (userResult.rows.length === 0) {
            await client.query('ROLLBACK')
            return res.status(404).json({ error: 'User not found' })
        }

        // Sync with org_members
        const memberCheck = await client.query('SELECT member_id FROM public.org_members WHERE user_id = $1', [id])
        let memberId
        if (memberCheck.rows.length > 0) {
            memberId = memberCheck.rows[0].member_id
            // Redundant fields (full_name, position_title, branch_id) are set to NULL 
            // since user_id is provided.
            await client.query(
                'UPDATE public.org_members SET full_name = $1, position_title = $2, status = $3, branch_id = $4 WHERE member_id = $5',
                [null, null, status, null, memberId]
            )
        } else {
            // Create member with NULL redundant fields
            const memberInsert = await client.query(
                'INSERT INTO public.org_members (full_name, position_title, status, user_id, branch_id, created_at) VALUES ($1, $2, $3, $4, $5, NOW()) RETURNING member_id',
                [null, null, status, id, null]
            )
            memberId = memberInsert.rows[0].member_id
        }

        // If making inactive (status 0), orphan subordinates
        if (Number(status) === 0) {
            // Orphan subordinates (members who report to this member)
            await client.query('UPDATE public.org_hierarchy SET reports_to_member_id = NULL WHERE reports_to_member_id = $1', [memberId])
            
            // Clear their own reports_to_member_id in the hierarchy record
            await client.query('UPDATE public.org_hierarchy SET reports_to_member_id = NULL WHERE member_id = $1', [memberId])
        }

        // 1.5 Handle Signatory Update (Always done now since it might be changed during edit)
        // First, clear this member from any signatory roles in any branch
        await client.query(
            `UPDATE public.branches 
             SET section_a = CASE WHEN section_a = $1 THEN NULL ELSE section_a END,
                 section_b = CASE WHEN section_b = $1 THEN NULL ELSE section_b END,
                 section_c = CASE WHEN section_c = $1 THEN NULL ELSE section_c END`,
            [memberId]
        )

        // Then, if a signatory type is provided and status is active, assign them to their branch
        if (signatory_type && Number(status) !== 0 && branch_id) {
            await client.query(
                `UPDATE public.branches SET ${signatory_type} = $1 WHERE branch_id = $2`,
                [memberId, branch_id]
            )
        }

        // Sync with org_hierarchy (if status is not 0, or even if it is, we might update who they report to if provided)
        if (Number(status) !== 0) {
            const hierarchyCheck = await client.query('SELECT hierarchy_id FROM public.org_hierarchy WHERE member_id = $1', [memberId])
            if (hierarchyCheck.rows.length > 0) {
                await client.query('UPDATE public.org_hierarchy SET reports_to_member_id = $1 WHERE member_id = $2', [reports_to_member_id || null, memberId])
            } else {
                await client.query('INSERT INTO public.org_hierarchy (member_id, reports_to_member_id, effective_date, created_at) VALUES ($1, $2, CURRENT_DATE, NOW())', [memberId, reports_to_member_id || null])
            }
        }

        await client.query('COMMIT')
        res.json(userResult.rows[0])
    } catch (err) {
        await client.query('ROLLBACK')
        console.error(err)
        res.status(500).json({ error: 'Database error', details: err.message })
    } finally {
        client.release()
    }
})

export default router
