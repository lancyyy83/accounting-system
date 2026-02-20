import express from 'express';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();

/**
 * @route   GET /api/exchange-rates/latest/:base
 * @desc    Get latest exchange rates for a base currency
 * @access  Public (or Protected if you add middleware)
 */
router.get('/latest/:base', async (req, res) => {
    const { base } = req.params;
    const apiKey = process.env.EXCHANGE_RATE_API_KEY;
    const baseUrl = process.env.EXCHANGE_RATE_API_BASE_URL;

    if (!apiKey || apiKey === 'YOUR_API_KEY_HERE') {
        return res.status(500).json({ 
            error: 'Exchange Rate API key is not configured.' 
        });
    }

    try {
        const response = await fetch(`${baseUrl}/${apiKey}/latest/${base}`);
        const data = await response.json();

        if (data.result === 'error') {
            return res.status(400).json({ 
                error: data['error-type'] || 'Failed to fetch exchange rates' 
            });
        }

        res.json(data);
    } catch (error) {
        console.error('Exchange Rate API Error:', error);
        res.status(500).json({ error: 'Internal server error while fetching exchange rates' });
    }
});

export default router;
