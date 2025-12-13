const { supabase } = require('../utils/db');

/**
 * AI Security Engine for Anomaly Detection
 * @param {string} walletAddress - The user's wallet address
 * @param {string} ip - The request IP address
 * @param {string} userAgent - The request User-Agent
 * @param {number} nonceTimestamp - Timestamp when the nonce was generated (ms)
 * @returns {Promise<{riskScore: number, status: 'ALLOW' | 'BLOCK' | '2FA'}>}
 */
async function checkLoginRisk(walletAddress, ip, userAgent, nonceTimestamp) {
  let riskScore = 0;
  const reasons = [];

  // 1. Bot Detection: Reaction Time
  // If the time between getting a nonce and signing it is inhumanly fast (< 100ms), it's likely a script.
  const reactionTime = Date.now() - nonceTimestamp;
  if (reactionTime < 100) {
    console.warn(`[Security] Bot detected: Reaction time ${reactionTime}ms`);
    return { riskScore: 100, status: 'BLOCK', reason: 'Bot behavior detected (inhuman reaction time)' };
  }

  // 2. Geo-Velocity Check (Mocked)
  // Logic: If the last login was < 10 mins ago from a different country, flag as SUSPICIOUS.
  // In a real app, we would use a GeoIP library (e.g., maxmind) to resolve IP to Country.
  
  // Fetch last successful login for this user
  const { data: lastLoginData, error: lastLoginError } = await supabase
    .from('login_logs')
    .select('ip_address, timestamp')
    .eq('wallet_address', walletAddress)
    .eq('status', 'SUCCESS')
    .order('timestamp', { ascending: false })
    .limit(1)
    .single();

  if (!lastLoginError && lastLoginData) {
    const lastLoginTime = new Date(lastLoginData.timestamp).getTime();
    const timeDiffMinutes = (Date.now() - lastLoginTime) / (1000 * 60);

    // Mock Geo-IP Logic:
    // We simulate a "different country" scenario if the IP is different and time diff is small.
    // In production: if (getCountry(ip) !== getCountry(lastLoginData.ip_address) && timeDiffMinutes < 10)
    if (ip !== lastLoginData.ip_address && timeDiffMinutes < 10) {
      riskScore += 70;
      reasons.push('Impossible travel (Geo-Velocity)');
    }
  }

  // 3. New Device & Admin Role Check
  // Check if this wallet has ever logged in with this user_agent
  const { data: deviceHistory, error: deviceError } = await supabase
    .from('login_logs')
    .select('id')
    .eq('wallet_address', walletAddress)
    .eq('user_agent', userAgent)
    .limit(1);

  const isNewDevice = !deviceError && deviceHistory.length === 0;

  if (isNewDevice) {
    // Check user role
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('role')
      .eq('wallet_address', walletAddress)
      .single();

    if (!userError && userData && userData.role === 'admin') {
      riskScore += 80;
      reasons.push('New device login for Admin account');
    } else {
      riskScore += 20; // Slight risk for new device on normal user
      reasons.push('New device detected');
    }
  }

  // Determine Status based on Risk Score
  let status = 'ALLOW';
  if (riskScore >= 80) {
    status = 'BLOCK';
  } else if (riskScore >= 50) {
    status = '2FA'; // In this simplified backend, we might treat 2FA as BLOCK or just log it.
  }

  console.log(`[Security] Check for ${walletAddress}: Score ${riskScore} (${status}) - ${reasons.join(', ')}`);

  return { riskScore, status, reasons };
}

module.exports = { checkLoginRisk };
