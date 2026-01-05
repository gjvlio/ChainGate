const { ethers } = require('ethers');
const { SiweMessage } = require('siwe');

// Configuration
const API_URL = 'http://localhost:3000/api';
const MALICIOUS_USER_AGENT = 'Mozilla/5.0 (compatible; ChaosBot/1.0; +http://chaos.example.com)';
const REAL_USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

async function getNonce() {
    const res = await fetch(`${API_URL}/auth/nonce`);
    const data = await res.json();
    return data.nonce;
}

async function createSignedMessage(wallet, nonce) {
    const domain = 'localhost:5173';
    const origin = 'http://localhost:5173';
    const statement = 'Sign in with Ethereum to the app.';
    const message = new SiweMessage({
        domain,
        address: wallet.address,
        statement,
        uri: origin,
        version: '1',
        chainId: 1,
        nonce
    });
    const messageText = message.prepareMessage();
    const signature = await wallet.signMessage(messageText);
    return { message: messageText, signature };
}

async function simulateAttack() {
    console.log('😈 Starting Distributed Denial of Trust (Simulation)...');
    console.log(`🎯 Target: ${API_URL}`);
    console.log(`🤖 Agent: ${MALICIOUS_USER_AGENT}`);

    try {
        // 1. Generate a random wallet
        const wallet = ethers.Wallet.createRandom();
        console.log(`\n🔑 Generated Attacker Wallet: ${wallet.address}`);

        // --- STEP A: REGISTER USER ---
        console.log('\n[Phase 1] Registering User (Normal Login)...');
        const nonce1 = await getNonce();

        // Wait to pass "Inhuman reaction time" security check (>500ms)
        await new Promise(r => setTimeout(r, 1500));

        const auth1 = await createSignedMessage(wallet, nonce1);

        const regRes = await fetch(`${API_URL}/auth/verify`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'User-Agent': REAL_USER_AGENT
            },
            body: JSON.stringify(auth1)
        });

        if (!regRes.ok) {
            console.error('❌ Registration Failed:', await regRes.json());
            return;
        }
        console.log('✅ User Registered Successfully.');

        // --- STEP B: ATTACK ---
        console.log('\n[Phase 2] Launching Attack (Malicious Login)...');
        const nonce2 = await getNonce(); // NEW NONCE
        const auth2 = await createSignedMessage(wallet, nonce2); // NEW SIGNATURE

        const verifyRes = await fetch(`${API_URL}/auth/verify`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'User-Agent': MALICIOUS_USER_AGENT
            },
            body: JSON.stringify(auth2)
        });

        const result = await verifyRes.json();

        if (verifyRes.status === 403) {
            console.log('\n🚫 ATTACK BLOCKED SUCCESSFULLY!');
            console.log('------------------------------------------------');
            console.log(`Status: ${result.error}`);
            console.log(`Reasons: ${result.reasons.join(', ')}`);
            console.log('------------------------------------------------');
            console.log('✅ Check the Security Feed/Analytics in your Dashboard now.');
        } else if (verifyRes.ok) {
            console.log('\n⚠️  ATTACK SUCCEEDED (Unexpected)');
            console.log('The security engine did NOT block this request.');
            console.log(result);
        } else {
            console.log('\n❌ Request Failed (Network/Server Error)');
            console.log(verifyRes.status, result);
        }

    } catch (error) {
        console.error('\n💥 Script Error:', error);
    }
}

simulateAttack();
