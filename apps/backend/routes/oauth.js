const express = require('express');
const router = express.Router();
const { supabase, redis } = require('../utils/db');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

// Helper
const generateCode = () => crypto.randomBytes(16).toString('hex');

/**
 * GET /api/oauth/authorize
 * Initiates the OAuth flow.
 * Query Params: client_id, redirect_uri, state, response_type=code
 */
router.get('/authorize', async (req, res) => {
  try {
    const { client_id, redirect_uri, state, response_type } = req.query;

    if (!client_id || !redirect_uri) {
      return res.status(400).json({ error: 'Missing client_id or redirect_uri' });
    }

    if (response_type !== 'code') {
      return res.status(400).json({ error: 'Unsupported response_type. Use "code".' });
    }

    // 1. Verify Application exists and redirect_uri is valid
    const { data: app, error } = await supabase
      .from('applications')
      .select('*')
      .eq('client_id', client_id)
      .single();

    if (error || !app) {
      return res.status(400).json({ error: 'Invalid client_id' });
    }

    if (!app.redirect_uris.includes(redirect_uri)) {
      return res.status(400).json({ error: 'Invalid redirect_uri' });
    }

    // 2. Generate Flow ID (session for this login attempt)
    const flowId = generateCode();
    
    // 3. Store flow data in Redis (10 minutes TTL)
    await redis.set(`oauth_flow:${flowId}`, JSON.stringify({
      client_id,
      redirect_uri,
      state, // Client's state to prevent CSRF
      app_name: app.name
    }), 'EX', 600);

    // 4. Redirect to Frontend Login Page with flow_id
    // Assuming Frontend is running on same domain or we know the URL.
    // For MVP, we'll assume standard Vite port or use env var.
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    res.redirect(`${frontendUrl}/login?flow_id=${flowId}`);

  } catch (error) {
    console.error('OAuth Authorize Error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

/**
 * POST /api/oauth/token
 * Exchanges authorization code for access token.
 * Body: client_id, client_secret, code, grant_type=authorization_code, redirect_uri
 */
router.post('/token', async (req, res) => {
  try {
    const { client_id, client_secret, code, grant_type, redirect_uri } = req.body;

    if (grant_type !== 'authorization_code') {
      return res.status(400).json({ error: 'Unsupported grant_type' });
    }

    // 1. Verify Client
    const { data: app, error } = await supabase
      .from('applications')
      .select('*')
      .eq('client_id', client_id)
      .eq('client_secret', client_secret)
      .single();

    if (error || !app) {
      return res.status(401).json({ error: 'Invalid client credentials' });
    }

    // 2. Retrieve Code from Redis
    const codeKey = `oauth_code:${code}`;
    const codeDataStr = await redis.get(codeKey);

    if (!codeDataStr) {
      return res.status(400).json({ error: 'Invalid or expired code' });
    }

    const codeData = JSON.parse(codeDataStr);

    // 3. Verify matching redirect_uri (Security requirement)
    // Note: In strict OAuth, redirect_uri must match the one in authorize
    if (codeData.redirect_uri && redirect_uri && codeData.redirect_uri !== redirect_uri) {
      return res.status(400).json({ error: 'redirect_uri mismatch' });
    }
    
    // 4. Delete code (Single Use)
    await redis.del(codeKey);

    // 5. Generate Access Token (JWT)
    // This token is for the CLIENT to access API on behalf of USER
    // Or it's an ID Token. For MVP, we'll return a JWT containing user info.
    const accessToken = jwt.sign(
      { 
        sub: codeData.wallet_address,
        client_id: app.client_id,
        role: 'user',
        scope: 'profile' 
      },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.json({
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: 3600
    });

  } catch (error) {
    console.error('OAuth Token Error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

/**
 * GET /api/oauth/userinfo
 * Returns user profile. Requires Authorization: Bearer <token>
 */
router.get('/userinfo', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'No token provided' });

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get latest risk info or user data
    const { data: user } = await supabase
      .from('users')
      .select('wallet_address, created_at, role')
      .eq('wallet_address', decoded.sub)
      .single();

    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json({
      sub: user.wallet_address,
      wallet_address: user.wallet_address,
      role: user.role,
      created_at: user.created_at,
      risk_score: 'LOW' // Placeholder, would come from risk engine
    });

  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

module.exports = router;
