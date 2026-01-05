const express = require('express');
const router = express.Router();
const { supabase } = require('../utils/db');
const crypto = require('crypto');
const requireAuth = require('../middleware/requireAuth');

// Helper to generate secrets
const generateClientId = () => 'client_' + crypto.randomBytes(8).toString('hex');
const generateClientSecret = () => 'secret_' + crypto.randomBytes(16).toString('hex');

// All routes require authentication
router.use(requireAuth);

/**
 * GET /api/apps
 * List user's applications
 */
router.get('/', async (req, res) => {
    try {
        const { walletAddress } = req.user;

        const { data: apps, error } = await supabase
            .from('applications')
            .select('*')
            .eq('owner_wallet', walletAddress)
            .order('created_at', { ascending: false });

        if (error) throw error;

        res.json(apps);
    } catch (error) {
        console.error('Get Apps Error:', error);
        res.status(500).json({ error: 'Failed to fetch applications' });
    }
});

/**
 * POST /api/apps
 * Create a new application
 * Body: name, redirect_uris (array)
 */
router.post('/', async (req, res) => {
    try {
        const { walletAddress } = req.user;
        const { name, redirect_uris } = req.body;

        if (!name || !redirect_uris || !Array.isArray(redirect_uris)) {
            return res.status(400).json({ error: 'Invalid input' });
        }

        const client_id = generateClientId();
        const client_secret = generateClientSecret();

        const { data, error } = await supabase
            .from('applications')
            .insert({
                name,
                redirect_uris,
                client_id,
                client_secret,
                owner_wallet: walletAddress
            })
            .select()
            .single();

        if (error) throw error;

        res.status(201).json(data);
    } catch (error) {
        console.error('Create App Error:', error);
        res.status(500).json({ error: 'Failed to create application' });
    }
});

module.exports = router;
