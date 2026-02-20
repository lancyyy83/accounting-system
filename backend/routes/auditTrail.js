import express from 'express'
import { pool } from '../db.js'

const router = express.Router()

// Get approval queue audit logs (OBR and JEV actions)
router.get('/', async (req, res) => {
    try {
        const { search, fromDate, toDate, type, action } = req.query
        let conditions = []
        let queryParams = []

        if (search) {
            queryParams.push(`%${search}%`)
            conditions.push(`(actor ILIKE $${queryParams.length} OR transaction_id ILIKE $${queryParams.length})`)
        }

        if (fromDate) {
            queryParams.push(fromDate)
            conditions.push(`occurred_at >= $${queryParams.length}`)
        }

        if (toDate) {
            queryParams.push(`${toDate} 23:59:59`)
            conditions.push(`occurred_at <= $${queryParams.length}`)
        }

        if (type && type !== 'All') {
            if (type === 'ObR Only') {
                conditions.push(`action LIKE '%OBR%'`)
            } else if (type === 'JEV Only') {
                conditions.push(`action LIKE '%JEV%'`)
            }
        }

        if (action && action !== 'All') {
            if (action === 'Verified') {
                conditions.push(`action LIKE '%Moved%'`)
            } else {
                queryParams.push(`%${action}%`)
                conditions.push(`action LIKE $${queryParams.length}`)
            }
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

        const query = `
			SELECT
				row_number() OVER (ORDER BY occurred_at DESC) AS id,
				occurred_at AS timestamp,
				actor,
				transaction_id AS "transactionId",
				action
			FROM (
				SELECT * FROM (
                    -- OBR Created
                    SELECT o.created_at AS occurred_at, COALESCE(u.username, CAST(o.created_by_id AS text)) AS actor, o.obr_id AS transaction_id, 'Created OBR' AS action
                    FROM obligations o
                    LEFT JOIN users u ON o.created_by_id = u.user_id
                    WHERE o.created_at IS NOT NULL

                    UNION ALL

                    -- OBR Verified (Moved to Final Approval)
                    SELECT o.verified_at AS occurred_at, COALESCE(u.username, CAST(o.verified_by_id AS text)) AS actor, o.obr_id AS transaction_id, 'Moved OBR to Final Approval' AS action
                    FROM obligations o
                    LEFT JOIN users u ON o.verified_by_id = u.user_id
                    WHERE o.verified_at IS NOT NULL

                    UNION ALL

                    -- OBR Approved
                    SELECT o.approved_at AS occurred_at, COALESCE(u.username, CAST(o.approved_by_id AS text)) AS actor, o.obr_id AS transaction_id, 'Approved OBR' AS action
                    FROM obligations o
                    LEFT JOIN users u ON o.approved_by_id = u.user_id
                    WHERE o.approved_at IS NOT NULL

                    UNION ALL

                    -- OBR Rejected
                    SELECT o.rejected_at AS occurred_at, COALESCE(u.username, CAST(o.rejected_by_id AS text)) AS actor, o.obr_id AS transaction_id, 'Rejected OBR' AS action
                    FROM obligations o
                    LEFT JOIN users u ON o.rejected_by_id = u.user_id
                    WHERE o.rejected_at IS NOT NULL

                    UNION ALL

                    -- OBR Returned for Verification
                    SELECT o.returned_at AS occurred_at, COALESCE(u.username, CAST(o.returned_by_id AS text)) AS actor, o.obr_id AS transaction_id, 'Returned OBR to Pending' AS action
                    FROM obligations o
                    LEFT JOIN users u ON o.returned_by_id = u.user_id
                    WHERE o.returned_at IS NOT NULL

                    UNION ALL

                    -- JEV Created
                    SELECT j.created_at AS occurred_at, COALESCE(u.username, CAST(j.created_by_id AS text)) AS actor, j.jev_id AS transaction_id, 'Created JEV' AS action
                    FROM jev_headers j
                    LEFT JOIN users u ON j.created_by_id = u.user_id
                    WHERE j.created_at IS NOT NULL

                    UNION ALL

                    -- JEV Verified (Moved to Final Approval)
                    SELECT j.verified_at AS occurred_at, COALESCE(u.username, CAST(j.verified_by_id AS text)) AS actor, j.jev_id AS transaction_id, 'Moved JEV to Final Approval' AS action
                    FROM jev_headers j
                    LEFT JOIN users u ON j.verified_by_id = u.user_id
                    WHERE j.verified_at IS NOT NULL

                    UNION ALL

                    -- JEV Approved
                    SELECT j.approved_at AS occurred_at, COALESCE(u.username, CAST(j.approved_by_id AS text)) AS actor, j.jev_id AS transaction_id, 'Approved JEV' AS action
                    FROM jev_headers j
                    LEFT JOIN users u ON j.approved_by_id = u.user_id
                    WHERE j.approved_at IS NOT NULL

                    UNION ALL

                    -- JEV Rejected
                    SELECT j.rejected_at AS occurred_at, COALESCE(u.username, CAST(j.rejected_by_id AS text)) AS actor, j.jev_id AS transaction_id, 'Rejected JEV' AS action
                    FROM jev_headers j
                    LEFT JOIN users u ON j.rejected_by_id = u.user_id
                    WHERE j.rejected_at IS NOT NULL

                    UNION ALL

                    -- JEV Returned for Verification
                    SELECT j.returned_at AS occurred_at, COALESCE(u.username, CAST(j.returned_by_id AS text)) AS actor, j.jev_id AS transaction_id, 'Returned JEV to Pending' AS action
                    FROM jev_headers j
                    LEFT JOIN users u ON j.returned_by_id = u.user_id
                    WHERE j.returned_at IS NOT NULL
                ) combined
                ${whereClause}
			) logs
			ORDER BY occurred_at DESC
		`

        const result = await pool.query(query, queryParams)
        res.json(result.rows)
    } catch (error) {
        console.error('Error fetching audit trail logs:', error)
        res.status(500).json({ error: error.message })
    }
})

// Get latest 5 audit trail entries
router.get('/latest', async (req, res) => {
    try {
        const query = `
			SELECT
				occurred_at AS timestamp,
				actor,
				transaction_id AS "transactionId",
				action
			FROM (
				-- OBR Created
				SELECT o.created_at AS occurred_at, COALESCE(u.username, CAST(o.created_by_id AS text)) AS actor, o.obr_id AS transaction_id, 'Created OBR' AS action
				FROM obligations o
				LEFT JOIN users u ON o.created_by_id = u.user_id
				WHERE o.created_at IS NOT NULL

				UNION ALL

				-- OBR Verified (Moved to Final Approval)
				SELECT o.verified_at AS occurred_at, COALESCE(u.username, CAST(o.verified_by_id AS text)) AS actor, o.obr_id AS transaction_id, 'Moved OBR to Final Approval' AS action
				FROM obligations o
				LEFT JOIN users u ON o.verified_by_id = u.user_id
				WHERE o.verified_at IS NOT NULL

				UNION ALL

				-- OBR Approved
				SELECT o.approved_at AS occurred_at, COALESCE(u.username, CAST(o.approved_by_id AS text)) AS actor, o.obr_id AS transaction_id, 'Approved OBR' AS action
				FROM obligations o
				LEFT JOIN users u ON o.approved_by_id = u.user_id
				WHERE o.approved_at IS NOT NULL

				UNION ALL

				-- OBR Rejected
				SELECT o.rejected_at AS occurred_at, COALESCE(u.username, CAST(o.rejected_by_id AS text)) AS actor, o.obr_id AS transaction_id, 'Rejected OBR' AS action
				FROM obligations o
				LEFT JOIN users u ON o.rejected_by_id = u.user_id
				WHERE o.rejected_at IS NOT NULL

				UNION ALL

				-- OBR Returned for Verification
				SELECT o.returned_at AS occurred_at, COALESCE(u.username, CAST(o.returned_by_id AS text)) AS actor, o.obr_id AS transaction_id, 'Returned OBR to Pending' AS action
				FROM obligations o
				LEFT JOIN users u ON o.returned_by_id = u.user_id
				WHERE o.returned_at IS NOT NULL

				UNION ALL

				-- JEV Created
				SELECT j.created_at AS occurred_at, COALESCE(u.username, CAST(j.created_by_id AS text)) AS actor, j.jev_id AS transaction_id, 'Created JEV' AS action
				FROM jev_headers j
				LEFT JOIN users u ON j.created_by_id = u.user_id
				WHERE j.created_at IS NOT NULL

				UNION ALL

				-- JEV Verified (Moved to Final Approval)
				SELECT j.verified_at AS occurred_at, COALESCE(u.username, CAST(j.verified_by_id AS text)) AS actor, j.jev_id AS transaction_id, 'Moved JEV to Final Approval' AS action
				FROM jev_headers j
				LEFT JOIN users u ON j.verified_by_id = u.user_id
				WHERE j.verified_at IS NOT NULL

				UNION ALL

				-- JEV Approved
				SELECT j.approved_at AS occurred_at, COALESCE(u.username, CAST(j.approved_by_id AS text)) AS actor, j.jev_id AS transaction_id, 'Approved JEV' AS action
				FROM jev_headers j
				LEFT JOIN users u ON j.approved_by_id = u.user_id
				WHERE j.approved_at IS NOT NULL

				UNION ALL

				-- JEV Rejected
				SELECT j.rejected_at AS occurred_at, COALESCE(u.username, CAST(j.rejected_by_id AS text)) AS actor, j.jev_id AS transaction_id, 'Rejected JEV' AS action
				FROM jev_headers j
				LEFT JOIN users u ON j.rejected_by_id = u.user_id
				WHERE j.rejected_at IS NOT NULL

				UNION ALL

				-- JEV Returned for Verification
				SELECT j.returned_at AS occurred_at, COALESCE(u.username, CAST(j.returned_by_id AS text)) AS actor, j.jev_id AS transaction_id, 'Returned JEV to Pending' AS action
				FROM jev_headers j
				LEFT JOIN users u ON j.returned_by_id = u.user_id
				WHERE j.returned_at IS NOT NULL
			) logs
			WHERE occurred_at IS NOT NULL
			ORDER BY occurred_at DESC
			LIMIT 5
		`

        const result = await pool.query(query)
        res.json(result.rows)
    } catch (error) {
        console.error('Error fetching latest audit logs:', error)
        res.status(500).json({ error: error.message })
    }
})

export default router
