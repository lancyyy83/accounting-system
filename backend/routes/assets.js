import express from 'express'
import { pool } from '../db.js'

const router = express.Router()

// Ensure assets table has description column
pool.query('ALTER TABLE assets ADD COLUMN IF NOT EXISTS description TEXT').catch((err) => console.error('Error adding description column:', err))

// Get registered assets for Master List
router.get('/', async (req, res) => {
    try {
        const query = `
            SELECT 
                a.*, 
                jh.jev_date,
                o.payee as supplier,
                o.procurement_type,
                o.purpose,
                ad.depreciation_amount,
                ad.year as depreciation_year
            FROM assets a
            LEFT JOIN jev_headers jh ON a.jev_id = jh.jev_id
            LEFT JOIN obligations o ON jh.obr_id = o.obr_id
            LEFT JOIN asset_depreciation ad ON a.depreciation_id = ad.depreciation_id
            ORDER BY a.asset_id DESC
        `
        const result = await pool.query(query)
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
            const { serialno, asset_name, description, location, custodian, acquisition_cost, acquisition_date, useful_life } = assetData

            // 1. Create a default depreciation record
            const depInsert = await client.query(
                `INSERT INTO asset_depreciation (depreciation_id, depreciation_amount, year) 
                 VALUES ((SELECT COALESCE(MAX(depreciation_id), 0) + 1 FROM asset_depreciation), $1, $2) 
                 RETURNING depreciation_id`,
                [0, currentDate],
            )
            const depreciation_id = depInsert.rows[0].depreciation_id

            // 2. Insert into assets
            const asset_id = `AST-${timestamp}-${i}-${Math.floor(Math.random() * 1000)}`

            const assetInsert = await client.query(
                `INSERT INTO assets (
                    asset_id, jev_id, serialno, asset_name, description, location, 
                    custodian, acquisition_cost, acquisition_date, 
                    useful_life, depreciation_id
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
                [asset_id, jev_id, serialno, asset_name, description, location, custodian, acquisition_cost, acquisition_date, useful_life, depreciation_id],
            )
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
