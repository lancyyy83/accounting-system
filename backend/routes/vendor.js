import express from 'express';
import { pool } from '../db.js';

const router = express.Router();

// Check if the vendor api is working
router.get('/health', (req, res) => {
    res.json({ status: 'Vendor API is healthy' });
});

// Get all vendors
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM public.vendors ORDER BY created_at DESC'
        );

        if (!result.rows.length) {
            return res.status(404).json({
                error: 'No vendors found'
            });
        }

        res.json(result.rows);

    } catch (err) {
        console.error('GET vendors error:', err);

        res.status(500).json({
            error: 'Failed to fetch vendors',
            details: err.message || 'Unknown error'
        });
    }
});

router.post('/', async (req, res) => {
    try {

        // ✅ Check if JSON body exists
        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({
                error: 'Request body is missing or invalid JSON'
            });
        }

        const {
            company_name,
            address,
            tin,
            contact_person,
            phone,
            fax,
            email,
            account_group,
            status,
            payment_term,
            discount_percentage,
            sec_registration,
            philgeps_id,
            is_active
        } = req.body;

        // ✅ Required field validation
        if (!company_name || company_name.trim() === '') {
            return res.status(400).json({
                error: 'Company name is required'
            });
        }

        const result = await pool.query(
            `INSERT INTO vendors
            (company_name, address, tin, contact_person, phone, fax, email,
             account_group, status, payment_term, discount_percentage,
             sec_registration, philgeps_id, is_active)
            VALUES
            ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
            RETURNING *`,
            [
                company_name,
                address,
                tin,
                contact_person,
                phone,
                fax,
                email,
                account_group,
                status ?? 'Active',         // replaces null or undefined
                payment_term ?? 'Net 30',   // replaces null or undefined
                discount_percentage ?? 0,
                sec_registration ?? null,
                philgeps_id ?? null,
                is_active ?? true
            ]
        );

        res.status(201).json({
            message: 'Vendor created successfully',
            data: result.rows[0]
        });

    } catch (err) {
        console.error('POST vendor error:', err);

        res.status(500).json({
            error: 'Failed to create vendor',
            details: err.message || 'Unexpected server error'
        });
    }
});

router.put('/:id', async (req, res) => {
    // 1. Get the vendor ID from URL params and convert to integer
    const { id } = req.params;
    const vendorId = parseInt(id, 10);

    if (isNaN(vendorId)) {
        return res.status(400).json({ error: 'Invalid vendor ID' });
    }

    // 2. Destructure the fields from request body
    const {
        company_name,
        address,
        tin,
        contact_person,
        phone,
        fax,
        email,
        account_group,
        status,
        payment_term,
        discount_percentage,
        sec_registration,
        philgeps_id,
        is_active
    } = req.body;

    try {
        // 3. Update vendor record
        const result = await pool.query(
            `UPDATE vendors
             SET company_name = $1,
                 address = $2,
                 tin = $3,
                 contact_person = $4,
                 phone = $5,
                 fax = $6,
                 email = $7,
                 account_group = $8,
                 status = $9,
                 payment_term = $10,
                 discount_percentage = $11,
                 sec_registration = $12,
                 philgeps_id = $13,
                 is_active = $14
             WHERE vendor_id = $15
             RETURNING *`,
            [
                company_name,
                address,
                tin,
                contact_person,
                phone,
                fax,
                email,
                account_group,
                status,
                payment_term,
                discount_percentage ?? 0,
                sec_registration ?? null,
                philgeps_id ?? null,
                is_active ?? true,
                vendorId
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Vendor not found' });
        }

        res.json({
            message: 'Vendor updated successfully',
            data: result.rows[0]
        });

    } catch (err) {
        console.error('PUT vendor error:', err);
        res.status(500).json({ error: 'Failed to update vendor', details: err.message });
    }
});

export default router;