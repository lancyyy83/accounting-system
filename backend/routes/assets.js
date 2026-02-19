import express from 'express'
import { pool } from '../db.js'

const router = express.Router()

// Ensure assets table columns are large enough
const initDb = async () => {
    try {
        await pool.query('ALTER TABLE assets ADD COLUMN IF NOT EXISTS description TEXT')
        await pool.query('ALTER TABLE assets ALTER COLUMN asset_id TYPE VARCHAR(100)')
        await pool.query('ALTER TABLE assets ALTER COLUMN serialno TYPE VARCHAR(255)')
        await pool.query('ALTER TABLE assets ALTER COLUMN location TYPE VARCHAR(255)')
        await pool.query('ALTER TABLE assets ALTER COLUMN custodian TYPE VARCHAR(255)')
        await pool.query('ALTER TABLE assets ALTER COLUMN asset_name TYPE VARCHAR(255)')
        await pool.query('ALTER TABLE assets ALTER COLUMN jev_id TYPE VARCHAR(100)')

        // Ensure asset_depreciation has asset_id and salvage_value
        await pool.query('ALTER TABLE asset_depreciation ADD COLUMN IF NOT EXISTS asset_id VARCHAR(100)')

        // Handle renaming depreciation_amount to salvage_value if it hasn't been done
        const checkAmountCol = await pool.query(`
            SELECT column_name FROM information_schema.columns 
            WHERE table_name = 'asset_depreciation' AND column_name = 'depreciation_amount'
        `)
        if (checkAmountCol.rows.length > 0) {
            await pool.query('ALTER TABLE asset_depreciation RENAME COLUMN depreciation_amount TO salvage_value')
        } else {
            await pool.query('ALTER TABLE asset_depreciation ADD COLUMN IF NOT EXISTS salvage_value NUMERIC(15,2) DEFAULT 0')
        }

        // Make depreciation_id nullable in assets just in case we need to reorder
        await pool.query('ALTER TABLE assets ALTER COLUMN depreciation_id DROP NOT NULL')
    } catch (err) {
        console.error('Error migrating assets table:', err)
    }
}
initDb()

// Get registered assets for Master List
router.get('/', async (req, res) => {
    try {
        const { fundId, deptId } = req.query
        const query = `
            SELECT 
                a.*, 
                jh.jev_date,
                jh.status as jev_status,
                o.obr_id,
                o.payee as supplier,
                o.procurement_type,
                o.purpose,
                o.amount as obr_amount,
                o.status as obr_status,
                ad.salvage_value,
                ad.year as depreciation_year,
                f.fund_name,
                d.dept_name
            FROM assets a
            LEFT JOIN jev_headers jh ON a.jev_id = jh.jev_id
            LEFT JOIN obligations o ON jh.obr_id = o.obr_id
            LEFT JOIN departments d ON o.dept_id = d.dept_id
            LEFT JOIN budget_alotments ba ON o.id = ba.id
            LEFT JOIN funds f ON ba.fund_id = f.fund_id
            LEFT JOIN asset_depreciation ad ON a.depreciation_id = ad.depreciation_id
            WHERE ($1::INT IS NULL OR ba.fund_id = $1)
              AND ($2::VARCHAR IS NULL OR o.dept_id = $2)
            ORDER BY a.asset_id DESC
        `
        const result = await pool.query(query, [fundId || null, deptId || null])
        res.json(result.rows)
    } catch (error) {
        console.error('Error fetching assets:', error)
        res.status(500).json({ error: error.message })
    }
})

// Get OBRs eligible for asset registration (Approved/Closed, Goods/Infra, has JEV)
router.get('/eligible-obrs', async (req, res) => {
    try {
        const query = `
            SELECT DISTINCT ON (o.obr_id)
                o.obr_id,
                o.payee,
                o.procurement_type,
                o.purpose,
                o.amount as total_amount,
                jh.jev_id,
                jh.jev_date
            FROM obligations o
            JOIN jev_headers jh ON o.obr_id = jh.obr_id
            WHERE o.status IN (3, 4)
            AND jh.status IN (3, 4)
            AND o.procurement_type IN ('Goods', 'Infrastructure')
            AND jh.jev_id NOT IN (SELECT jev_id FROM assets WHERE jev_id IS NOT NULL)
            ORDER BY o.obr_id DESC
        `
        const result = await pool.query(query)
        res.json(result.rows)
    } catch (error) {
        console.error('Error fetching eligible OBRs:', error)
        res.status(500).json({ error: error.message })
    }
})

// Get particulars for a specific OBR
router.get('/obr-particulars/:obrId', async (req, res) => {
    try {
        const { obrId } = req.params
        const query = `
            SELECT * FROM obligation_particulars 
            WHERE obr_id = $1 
            ORDER BY line_id ASC
        `
        const result = await pool.query(query, [obrId])
        res.json(result.rows)
    } catch (error) {
        console.error('Error fetching OBR particulars:', error)
        res.status(500).json({ error: error.message })
    }
})

// Register multiple assets for a JEV
router.post('/register-bulk', async (req, res) => {
    const client = await pool.connect()
    try {
        const { jev_id, assets } = req.body

        if (!assets || !Array.isArray(assets) || assets.length === 0) {
            return res.status(400).json({ success: false, message: 'No assets provided' })
        }

        await client.query('BEGIN')

        const registeredAssets = []
        const timestamp = Date.now()
        const currentDate = new Date().toISOString().split('T')[0]

        for (let i = 0; i < assets.length; i++) {
            const assetData = assets[i]
            const { serialno, asset_name, description, location, custodian, acquisition_cost, acquisition_date, useful_life, salvage_value } = assetData

            const asset_id = `AST-${timestamp}-${i}-${Math.floor(Math.random() * 1000)}`

            // 1. Generate unique depreciation_id first
            const depIdResult = await client.query('SELECT COALESCE(MAX(depreciation_id), 0) + 1 as next_id FROM asset_depreciation')
            const depreciation_id = depIdResult.rows[0].next_id

            // 2. Insert into assets FIRST with NULL depreciation_id
            const assetInsert = await client.query(
                `INSERT INTO assets (
                    asset_id, jev_id, serialno, asset_name, description, location, 
                    custodian, acquisition_cost, acquisition_date, 
                    useful_life, depreciation_id
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NULL) RETURNING *`,
                [asset_id, jev_id, serialno, asset_name, description, location, custodian, acquisition_cost, acquisition_date, useful_life],
            )

            // 3. Now insert into asset_depreciation (satisfies asset_id foreign key)
            await client.query(
                `INSERT INTO asset_depreciation (depreciation_id, asset_id, salvage_value, year) 
                 VALUES ($1, $2, $3, $4)`,
                [depreciation_id, asset_id, salvage_value || 0, currentDate],
            )

            // 4. Update assets to link back to the depreciation record (satisfies fk_asset_depreciation)
            await client.query('UPDATE assets SET depreciation_id = $1 WHERE asset_id = $2', [depreciation_id, asset_id])

            registeredAssets.push(assetInsert.rows[0])
        }

        await client.query('COMMIT')
        res.json({ success: true, assets: registeredAssets })
    } catch (error) {
        await client.query('ROLLBACK')
        console.error('Error registering assets bulk:', error)
        res.status(500).json({ success: false, error: error.message })
    } finally {
        client.release()
    }
})

export default router
