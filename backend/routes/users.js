import express from 'express'
import { pool } from '../db.js'
import bcrypt from 'bcrypt'

const router = express.Router()

const accessPolicy = {
    roles: {
        0: {
            label: 'Admin',
            routes: [
                '/dashboard',
                '/budget-monitoring',
                '/obligation-requests',
                '/transaction-entry',
                '/approval-queue',
                '/asset-registry',
                '/reports-gallery',
                '/liabilities',
                '/settings',
                '/settings/general',
                '/settings/charts',
                '/settings/assets-depreciation',
                '/settings/budget-control',
                '/settings/work-flow',
                '/settings/transaction-rules',
                '/settings/user-management',
                '/settings/audit-trail',
                '/settings/user-logs',
                '/settings/departments',
            ],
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
            routes: [
                '/dashboard',
                '/budget-monitoring',
                '/approval-queue',
                '/asset-registry',
                '/reports-gallery',
                '/liabilities',
                '/settings',
                '/settings/general',
                '/settings/charts',
                '/settings/assets-depreciation',
                '/settings/budget-control',
                '/settings/work-flow',
                '/settings/transaction-rules',
                '/settings/user-management',
                '/settings/audit-trail',
                '/settings/user-logs',
                '/settings/departments',
            ],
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
            routes: [
                '/dashboard',
                '/budget-monitoring',
                '/approval-queue',
                '/asset-registry',
                '/reports-gallery',
                '/liabilities',
            ],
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
            routes: [
                '/dashboard',
                '/asset-registry',
                '/obligation-requests',
                '/transaction-entry',
                '/reports-gallery',
            ],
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
        const result = await pool.query('SELECT user_id, username, email, first_name, last_name, birthdate, access_level, designation, status, sex, created_at FROM public.users')
        res.json(result.rows)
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
    const { username, email, first_name, last_name, birthdate, access_level, designation, status, sex, password } = req.body
    try {
        // Hash password
        const saltRounds = 10
        const hashedPassword = await bcrypt.hash(password, saltRounds)

        const result = await pool.query('INSERT INTO public.users (username, email, first_name, last_name, birthdate, access_level, designation, status, sex, password) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING user_id, username, email, first_name, last_name, birthdate, access_level, designation, status, sex, created_at', [username, email, first_name, last_name, birthdate, access_level, designation, status, sex, hashedPassword])
        res.status(201).json(result.rows[0])
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

// Update user
router.put('/:id', async (req, res) => {
    const { id } = req.params
    const { username, email, first_name, last_name, birthdate, access_level, designation, status, sex, password } = req.body
    try {
        let query, params

        if (password && password.trim() !== '') {
            // Hash new password if provided
            const saltRounds = 10
            const hashedPassword = await bcrypt.hash(password, saltRounds)
            query = 'UPDATE public.users SET username = $1, email = $2, first_name = $3, last_name = $4, birthdate = $5, access_level = $6, designation = $7, status = $8, sex = $9, password = $10 WHERE user_id = $11 RETURNING user_id, username, email, first_name, last_name, birthdate, access_level, designation, status, sex, created_at'
            params = [username, email, first_name, last_name, birthdate, access_level, designation, status, sex, hashedPassword, id]
        } else {
            // Update without changing password
            query = 'UPDATE public.users SET username = $1, email = $2, first_name = $3, last_name = $4, birthdate = $5, access_level = $6, designation = $7, status = $8, sex = $9 WHERE user_id = $10 RETURNING user_id, username, email, first_name, last_name, birthdate, access_level, designation, status, sex, created_at'
            params = [username, email, first_name, last_name, birthdate, access_level, designation, status, sex, id]
        }

        const result = await pool.query(query, params)
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'User not found' })
        }
        res.json(result.rows[0])
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: 'Database error', details: err.message })
    }
})

export default router
