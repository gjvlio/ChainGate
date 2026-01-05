const express = require('express');
const router = express.Router();
const { generateNonce, SiweMessage } = require('siwe');
const jwt = require('jsonwebtoken');
const { redis, supabase } = require('../utils/db');
const { checkLoginRisk } = require('../services/aiSecurity');

// Helper to get IP
const getIp = (req) => req.headers['x-forwarded-for'] || req.socket.remoteAddress;

/**
 * GET /api/auth/nonce
 * Generates a random nonce and stores it in Redis with a timestamp.
 */
router.get('/nonce', async (req, res) => {
  try {
    const nonce = generateNonce();
    const ip = getIp(req);
    const key = `nonce:${ip}`;

    // Store nonce and generation timestamp
    const data = JSON.stringify({
      nonce,
      timestamp: Date.now()
    });

    // Set with 5 minutes expiration (300 seconds)
    await redis.set(key, data, 'EX', 300);

    res.status(200).json({ nonce });
  } catch (error) {
    console.error('Error generating nonce:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

/**
 * POST /api/auth/verify
 * Verifies the SIWE message, checks security risks, and issues a JWT.
 */
router.post('/verify', async (req, res) => {
  try {
    const { message, signature } = req.body;
    const ip = getIp(req);
    const userAgent = req.headers['user-agent'];

    if (!message || !signature) {
      return res.status(400).json({ error: 'Missing message or signature' });
    }

    // 1. Retrieve Nonce from Redis
    const key = `nonce:${ip}`;
    const storedDataString = await redis.get(key);

    if (!storedDataString) {
      return res.status(422).json({ error: 'Nonce expired or not found. Please reload.' });
    }

    const { nonce: storedNonce, timestamp: nonceTimestamp } = JSON.parse(storedDataString);

    // 2. Verify SIWE Message and Signature
    let SIWEObject = new SiweMessage(message);
    const { data: fields } = await SIWEObject.verify({ signature, nonce: storedNonce });

    // If verify throws, it goes to catch block. If it returns, it's valid.
    // fields.address is the recovered wallet address.
    const walletAddress = fields.address;

    // 3. Run AI Security Check
    const securityCheck = await checkLoginRisk(walletAddress, ip, userAgent, nonceTimestamp);

    if (securityCheck.status === 'BLOCK') {
      // Log failed attempt
      await supabase.from('login_logs').insert({
        wallet_address: walletAddress,
        ip_address: ip,
        user_agent: userAgent,
        status: 'BLOCKED_RISK',
        timestamp: new Date().toISOString()
      });

      return res.status(403).json({
        error: 'Login blocked by security system',
        reasons: securityCheck.reasons
      });
    }

    // 4. Security Pass - Proceed to Login

    // Upsert user
    const { data: existingUser } = await supabase
      .from('users')
      .select('*')
      .eq('wallet_address', walletAddress)
      .single();

    let role = 'user';
    if (existingUser) {
      role = existingUser.role;
      await supabase
        .from('users')
        .update({ last_login: new Date().toISOString() })
        .eq('wallet_address', walletAddress);
    } else {
      await supabase
        .from('users')
        .insert({
          wallet_address: walletAddress,
          role: 'user',
          created_at: new Date().toISOString(),
          last_login: new Date().toISOString()
        });
    }

    // Log success
    await supabase.from('login_logs').insert({
      wallet_address: walletAddress,
      ip_address: ip,
      user_agent: userAgent,
      status: 'SUCCESS',
      timestamp: new Date().toISOString()
    });

    // Delete nonce
    await redis.del(key);

    // 5. Generate JWT (Session Token for ChainGate Dashboard)
    const token = jwt.sign(
      { walletAddress, role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    // --- OAuth Integration Start ---
    const { flow_id } = req.body;
    let oauthResult = {};

    if (flow_id) {
      // Check if this is part of an OAuth flow
      const flowKey = `oauth_flow:${flow_id}`;
      const flowDataStr = await redis.get(flowKey);

      if (flowDataStr) {
        const flowData = JSON.parse(flowDataStr);
        const authCode = require('crypto').randomBytes(16).toString('hex');

        // Store Code mapping to user and OAuth params
        // TTL 10 mins
        await redis.set(`oauth_code:${authCode}`, JSON.stringify({
          wallet_address: walletAddress,
          client_id: flowData.client_id,
          redirect_uri: flowData.redirect_uri,
          scope: 'profile'
        }), 'EX', 600);

        // Delete flow_id (consumed)
        await redis.del(flowKey);

        oauthResult = {
          auth_code: authCode,
          redirect_uri: flowData.redirect_uri,
          state: flowData.state
        };
      }
    }
    // --- OAuth Integration End ---

    res.status(200).json({
      token,
      user: { walletAddress, role },
      securityStatus: securityCheck.status,
      ...oauthResult
    });

  } catch (error) {
    console.error('Verification Error:', error);

    // Log generic failure if we have enough info (e.g. if SIWE parsing worked but verification failed)
    // For now, just return 401
    res.status(401).json({ error: 'Authentication failed', details: error.message });
  }
});

module.exports = router;
