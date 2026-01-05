require('dotenv').config();
const express = require('express');
const axios = require('axios');
const cookieParser = require('cookie-parser');

const app = express();
const PORT = process.env.PORT || 4000;

// Configuration
const CHAINGATE_URL = process.env.CHAINGATE_BACKEND_URL || 'http://localhost:3000';
// Note: Browser needs to go to Frontend URL for authorize, but Backend URL for token exchange (unless proxy)
// Actually, /authorize is a BACKEND endpoint that redirects to FRONTEND.
// So CHAINGATE_AUTH_URL should be the Backend URL.
const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.CLIENT_SECRET;
const REDIRECT_URI = `http://localhost:${PORT}/callback`;

app.use(cookieParser());

// Home Page
app.get('/', (req, res) => {
    const token = req.cookies.access_token;
    const user = req.cookies.user_info ? JSON.parse(req.cookies.user_info) : null;

    if (token && user) {
        res.send(`
      <h1>Welcome back!</h1>
      <p>Logged in as: <b>${user.wallet_address}</b></p>
      <p>Role: ${user.role}</p>
      <p>Risk Score: ${user.risk_score || 'N/A'}</p>
      <a href="/logout">Logout</a>
    `);
    } else {
        res.send(`
      <h1>Demo Shop</h1>
      <p>This is a 3rd party application.</p>
      <a href="/login"><button style="padding: 10px 20px; font-size: 16px;">Log in with ChainGate</button></a>
      ${!CLIENT_ID ? '<p style="color:red">Warning: CLIENT_ID not set in .env</p>' : ''}
    `);
    }
});

// Initiate Login
app.get('/login', (req, res) => {
    const state = Math.random().toString(36).substring(7);
    // Redirect to ChainGate Backend /authorize
    const authUrl = `${CHAINGATE_URL}/api/oauth/authorize?client_id=${CLIENT_ID}&redirect_uri=${REDIRECT_URI}&response_type=code&state=${state}`;
    res.redirect(authUrl);
});

// OAuth Callback
app.get('/callback', async (req, res) => {
    const { code, state } = req.query;

    if (!code) {
        return res.send('Error: No code returned');
    }

    try {
        // Exchange Code for Token
        const tokenResponse = await axios.post(`${CHAINGATE_URL}/api/oauth/token`, {
            client_id: CLIENT_ID,
            client_secret: CLIENT_SECRET,
            code,
            grant_type: 'authorization_code',
            redirect_uri: REDIRECT_URI
        });

        const accessToken = tokenResponse.data.access_token;

        // Get User Info
        const userResponse = await axios.get(`${CHAINGATE_URL}/api/oauth/userinfo`, {
            headers: { Authorization: `Bearer ${accessToken}` }
        });

        const user = userResponse.data;

        // Set Cookies
        res.cookie('access_token', accessToken, { httpOnly: true });
        res.cookie('user_info', JSON.stringify(user), { httpOnly: true });

        res.redirect('/');

    } catch (error) {
        console.error('Login Failed:', error.response ? error.response.data : error.message);
        res.send(`Login Failed: ${error.response ? JSON.stringify(error.response.data) : error.message}`);
    }
});

app.get('/logout', (req, res) => {
    res.clearCookie('access_token');
    res.clearCookie('user_info');
    res.redirect('/');
});

app.listen(PORT, () => {
    console.log(`Demo Client running at http://localhost:${PORT}`);
    console.log(`Redirect URI: ${REDIRECT_URI}`);
    console.log(`Make sure to register this app in ChainGate Dashboard!`);
});
