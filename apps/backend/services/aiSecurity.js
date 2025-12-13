const { supabase } = require('../utils/db');
const { cache, rateLimit } = require('../utils/redis');
const geoip = require('geoip-lite');
const UAParser = require('ua-parser-js');
const crypto = require('crypto');

// ==================== CONFIGURATION ====================
const CONFIG = {
  // Rate Limiting
  RATE_LIMIT_PER_IP: 10,              // Max attempts per IP per window
  RATE_LIMIT_PER_WALLET: 5,           // Max attempts per wallet per window
  RATE_LIMIT_WINDOW: 900,             // 15 minutes in seconds
  GLOBAL_RATE_LIMIT: 100,             // Global max per window
  GLOBAL_RATE_WINDOW: 60,             // 1 minute
  
  // Bot Detection Thresholds
  MIN_REACTION_TIME: 500,             // Min human reaction time (ms)
  MAX_REACTION_TIME: 300000,          // Max reasonable time (5 minutes)
  SUSPICIOUS_REACTION_TIME: 1000,     // Suspiciously fast (ms)
  
  // Geo-Velocity
  IMPOSSIBLE_TRAVEL_TIME: 60,         // Minutes for impossible travel check
  MAX_TRAVEL_SPEED_KMH: 900,          // Max realistic travel speed (airplane)
  
  // Cache TTLs
  USER_PROFILE_CACHE_TTL: 3600,       // 1 hour
  GEO_CACHE_TTL: 86400,               // 24 hours
  DEVICE_FINGERPRINT_TTL: 2592000,    // 30 days
  
  // Risk Scoring
  RISK_THRESHOLD_BLOCK: 80,
  RISK_THRESHOLD_2FA: 50,
  RISK_THRESHOLD_ALLOW: 0,
};

// Known bot/automation user-agent patterns
const BOT_PATTERNS = [
  /bot/i, /crawler/i, /spider/i, /scraper/i,
  /curl/i, /wget/i, /python/i, /java/i, /okhttp/i,
  /headless/i, /phantom/i, /selenium/i, /puppeteer/i,
  /automat/i, /script/i,
];

// Known VPN/Proxy indicators (simplified - in production use proper VPN detection service)
const SUSPICIOUS_HOSTING_PROVIDERS = [
  'digitalocean', 'amazonaws', 'googlecloud', 'azure', 'linode',
  'vultr', 'ovh', 'hetzner', 'contabo',
];

// ==================== HELPER FUNCTIONS ====================

/**
 * Generate device fingerprint from user agent and other factors
 */
function generateDeviceFingerprint(userAgent, ip) {
  const parser = new UAParser(userAgent);
  const result = parser.getResult();
  
  // Create fingerprint from browser, OS, and normalized IP
  const fingerprintData = {
    browser: result.browser.name,
    browserVersion: result.browser.major,
    os: result.os.name,
    osVersion: result.os.version,
    device: result.device.type || 'desktop',
  };
  
  const fingerprintString = JSON.stringify(fingerprintData);
  return crypto.createHash('sha256').update(fingerprintString).digest('hex');
}

/**
 * Parse and analyze user agent
 */
function analyzeUserAgent(userAgent) {
  const parser = new UAParser(userAgent);
  const result = parser.getResult();
  
  const risks = [];
  let score = 0;
  
  // Check for bot patterns
  for (const pattern of BOT_PATTERNS) {
    if (pattern.test(userAgent)) {
      risks.push('Bot/Automation signature detected');
      score += 90;
      break;
    }
  }
  
  // Check for missing or suspicious browser
  if (!result.browser.name || result.browser.name === 'unknown') {
    risks.push('Unknown or missing browser');
    score += 40;
  }
  
  // Check for missing OS
  if (!result.os.name || result.os.name === 'unknown') {
    risks.push('Unknown or missing OS');
    score += 30;
  }
  
  // Headless browser indicators
  if (userAgent.toLowerCase().includes('headless')) {
    risks.push('Headless browser detected');
    score += 95;
  }
  
  return { parsed: result, risks, score };
}

/**
 * Check if IP is from hosting provider (potential VPN/Proxy)
 */
function isHostingProvider(ip) {
  try {
    const geo = geoip.lookup(ip);
    if (!geo) return false;
    
    // Simple heuristic: check ISP/organization name
    const org = (geo.org || '').toLowerCase();
    return SUSPICIOUS_HOSTING_PROVIDERS.some(provider => org.includes(provider));
  } catch (err) {
    return false;
  }
}

/**
 * Calculate distance between two geographic points (Haversine formula)
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
}

/**
 * Get or cache GeoIP lookup
 */
async function getGeoLocation(ip) {
  const cacheKey = `geo:${ip}`;
  
  // Try cache first
  let geo = await cache.get(cacheKey);
  if (geo) return geo;
  
  // Lookup and cache
  geo = geoip.lookup(ip) || { country: 'Unknown', ll: [0, 0] };
  await cache.set(cacheKey, geo, CONFIG.GEO_CACHE_TTL);
  
  return geo;
}

/**
 * Get cached user profile or fetch from DB
 */
async function getUserProfile(walletAddress) {
  const cacheKey = `user:${walletAddress}`;
  
  // Try cache first
  let profile = await cache.get(cacheKey);
  if (profile) return profile;
  
  // Fetch from database
  const { data, error } = await supabase
    .from('users')
    .select('role, created_at')
    .eq('wallet_address', walletAddress)
    .single();
  
  if (!error && data) {
    profile = data;
    await cache.set(cacheKey, profile, CONFIG.USER_PROFILE_CACHE_TTL);
    return profile;
  }
  
  return null;
}

/**
 * Get last successful login info with caching
 */
async function getLastLogin(walletAddress) {
  const cacheKey = `last_login:${walletAddress}`;
  
  // Try cache first
  let lastLogin = await cache.get(cacheKey);
  if (lastLogin) return lastLogin;
  
  // Fetch from database
  const { data, error } = await supabase
    .from('login_logs')
    .select('ip_address, timestamp, user_agent')
    .eq('wallet_address', walletAddress)
    .eq('status', 'SUCCESS')
    .order('timestamp', { ascending: false })
    .limit(1)
    .single();
  
  if (!error && data) {
    lastLogin = data;
    // Cache for short time since it updates frequently
    await cache.set(cacheKey, lastLogin, 300); // 5 minutes
    return lastLogin;
  }
  
  return null;
}

/**
 * Check if device fingerprint is known
 */
async function isKnownDevice(walletAddress, fingerprint) {
  const cacheKey = `devices:${walletAddress}`;
  const knownDevices = await cache.smembers(cacheKey);
  return knownDevices.includes(fingerprint);
}

/**
 * Register new device fingerprint
 */
async function registerDevice(walletAddress, fingerprint) {
  const cacheKey = `devices:${walletAddress}`;
  await cache.sadd(cacheKey, fingerprint);
}

/**
 * Track login pattern for behavioral analysis
 */
async function trackLoginPattern(walletAddress, timestamp) {
  const cacheKey = `login_pattern:${walletAddress}`;
  const hour = new Date(timestamp).getHours();
  await cache.zadd(cacheKey, timestamp, `${timestamp}:${hour}`, 86400 * 7); // Keep 7 days
}

/**
 * Analyze login patterns (time-based behavioral analysis)
 */
async function analyzeLoginPattern(walletAddress) {
  const cacheKey = `login_pattern:${walletAddress}`;
  const patterns = await cache.zrange(cacheKey, 0, -1);
  
  if (patterns.length < 5) return { unusual: false, score: 0 }; // Not enough data
  
  const currentHour = new Date().getHours();
  const hourCounts = {};
  
  patterns.forEach(pattern => {
    const hour = parseInt(pattern.split(':')[1]);
    hourCounts[hour] = (hourCounts[hour] || 0) + 1;
  });
  
  // Check if current hour is unusual for this user
  const currentHourCount = hourCounts[currentHour] || 0;
  const avgCount = patterns.length / 24;
  
  // If user rarely logs in at this hour
  if (currentHourCount < avgCount * 0.3) {
    return { unusual: true, score: 25, reason: 'Unusual login time for user' };
  }
  
  return { unusual: false, score: 0 };
}

// ==================== MAIN SECURITY FUNCTION ====================

/**
 * AI Security Engine for Anomaly Detection
 * @param {string} walletAddress - The user's wallet address
 * @param {string} ip - The request IP address
 * @param {string} userAgent - The request User-Agent
 * @param {number} nonceTimestamp - Timestamp when the nonce was generated (ms)
 * @returns {Promise<{riskScore: number, status: 'ALLOW' | 'BLOCK' | '2FA', reasons: string[], details: object}>}
 */
async function checkLoginRisk(walletAddress, ip, userAgent, nonceTimestamp) {
  let riskScore = 0;
  const reasons = [];
  const details = {};
  
  const startTime = Date.now();
  
  try {
    // ========== 1. RATE LIMITING (Brute Force Protection) ==========
    
    // Global rate limit check
    const globalLimit = await rateLimit.check(
      'global:login',
      CONFIG.GLOBAL_RATE_LIMIT,
      CONFIG.GLOBAL_RATE_WINDOW
    );
    
    if (!globalLimit.allowed) {
      console.warn(`[Security] Global rate limit exceeded`);
      return {
        riskScore: 100,
        status: 'BLOCK',
        reasons: ['Global rate limit exceeded - system under attack'],
        details: { resetIn: globalLimit.resetIn },
      };
    }
    
    // Per-IP rate limit
    const ipLimit = await rateLimit.check(
      `ratelimit:ip:${ip}`,
      CONFIG.RATE_LIMIT_PER_IP,
      CONFIG.RATE_LIMIT_WINDOW
    );
    
    if (!ipLimit.allowed) {
      console.warn(`[Security] IP rate limit exceeded: ${ip}`);
      return {
        riskScore: 100,
        status: 'BLOCK',
        reasons: [`Too many login attempts from IP (${ipLimit.current}/${CONFIG.RATE_LIMIT_PER_IP})`],
        details: { resetIn: ipLimit.resetIn, remaining: 0 },
      };
    }
    
    // Per-wallet rate limit
    const walletLimit = await rateLimit.check(
      `ratelimit:wallet:${walletAddress}`,
      CONFIG.RATE_LIMIT_PER_WALLET,
      CONFIG.RATE_LIMIT_WINDOW
    );
    
    if (!walletLimit.allowed) {
      console.warn(`[Security] Wallet rate limit exceeded: ${walletAddress}`);
      riskScore += 60;
      reasons.push(`Multiple failed login attempts for this wallet (${walletLimit.current}/${CONFIG.RATE_LIMIT_PER_WALLET})`);
    }
    
    details.rateLimits = {
      ip: { remaining: ipLimit.remaining, resetIn: ipLimit.resetIn },
      wallet: { remaining: walletLimit.remaining, resetIn: walletLimit.resetIn },
    };
    
    // ========== 2. BOT DETECTION ==========
    
    // 2a. Reaction Time Analysis
    const reactionTime = Date.now() - nonceTimestamp;
    details.reactionTime = reactionTime;
    
    if (reactionTime < CONFIG.MIN_REACTION_TIME) {
      console.warn(`[Security] Bot detected: Inhuman reaction time ${reactionTime}ms`);
      riskScore += 95;
      reasons.push(`Inhuman reaction time detected (${reactionTime}ms)`);
    } else if (reactionTime < CONFIG.SUSPICIOUS_REACTION_TIME) {
      riskScore += 40;
      reasons.push(`Suspiciously fast reaction time (${reactionTime}ms)`);
    } else if (reactionTime > CONFIG.MAX_REACTION_TIME) {
      riskScore += 20;
      reasons.push(`Unusually long reaction time (${reactionTime}ms)`);
    }
    
    // 2b. User-Agent Analysis
    const uaAnalysis = analyzeUserAgent(userAgent);
    details.userAgent = uaAnalysis.parsed;
    
    if (uaAnalysis.score > 0) {
      riskScore += uaAnalysis.score;
      reasons.push(...uaAnalysis.risks);
    }
    
    // 2c. Device Fingerprinting
    const fingerprint = generateDeviceFingerprint(userAgent, ip);
    details.fingerprint = fingerprint;
    
    const isKnown = await isKnownDevice(walletAddress, fingerprint);
    details.isKnownDevice = isKnown;
    
    if (!isKnown) {
      // New device detected
      const userProfile = await getUserProfile(walletAddress);
      
      if (userProfile && userProfile.role === 'admin') {
        riskScore += 70;
        reasons.push('New device detected for admin account');
      } else {
        riskScore += 20;
        reasons.push('New device detected');
      }
      
      details.isAdmin = userProfile?.role === 'admin';
    }
    
    // ========== 3. GEO-VELOCITY & IMPOSSIBLE TRAVEL ==========
    
    const currentGeo = await getGeoLocation(ip);
    details.currentLocation = {
      country: currentGeo.country,
      city: currentGeo.city,
      coords: currentGeo.ll,
    };
    
    // Check for VPN/Proxy/Hosting
    if (isHostingProvider(ip)) {
      riskScore += 30;
      reasons.push('Connection from hosting provider/VPN detected');
      details.suspiciousProvider = true;
    }
    
    const lastLogin = await getLastLogin(walletAddress);
    
    if (lastLogin) {
      const lastGeo = await getGeoLocation(lastLogin.ip_address);
      const lastLoginTime = new Date(lastLogin.timestamp).getTime();
      const timeDiffMinutes = (Date.now() - lastLoginTime) / (1000 * 60);
      
      details.lastLocation = {
        country: lastGeo.country,
        city: lastGeo.city,
        coords: lastGeo.ll,
        timeSinceLastLogin: timeDiffMinutes,
      };
      
      // Calculate distance between locations
      if (currentGeo.ll && lastGeo.ll && currentGeo.ll[0] !== 0 && lastGeo.ll[0] !== 0) {
        const distance = calculateDistance(
          lastGeo.ll[0], lastGeo.ll[1],
          currentGeo.ll[0], currentGeo.ll[1]
        );
        
        details.travelDistance = distance;
        
        // Check for impossible travel
        if (timeDiffMinutes > 0 && timeDiffMinutes < CONFIG.IMPOSSIBLE_TRAVEL_TIME) {
          const requiredSpeed = (distance / timeDiffMinutes) * 60; // km/h
          details.requiredSpeed = requiredSpeed;
          
          if (requiredSpeed > CONFIG.MAX_TRAVEL_SPEED_KMH) {
            riskScore += 85;
            reasons.push(`Impossible travel detected (${Math.round(distance)}km in ${Math.round(timeDiffMinutes)} minutes)`);
          }
        }
      }
      
      // Different country check
      if (currentGeo.country !== lastGeo.country && timeDiffMinutes < 60) {
        riskScore += 45;
        reasons.push(`Login from different country (${lastGeo.country} → ${currentGeo.country})`);
      }
    }
    
    // ========== 4. BEHAVIORAL PATTERN ANALYSIS ==========
    
    const patternAnalysis = await analyzeLoginPattern(walletAddress);
    if (patternAnalysis.unusual) {
      riskScore += patternAnalysis.score;
      reasons.push(patternAnalysis.reason);
    }
    details.behaviorPattern = patternAnalysis;
    
    // Track this login attempt for future pattern analysis
    await trackLoginPattern(walletAddress, Date.now());
    
    // ========== 5. DETERMINE FINAL STATUS ==========
    
    let status = 'ALLOW';
    if (riskScore >= CONFIG.RISK_THRESHOLD_BLOCK) {
      status = 'BLOCK';
    } else if (riskScore >= CONFIG.RISK_THRESHOLD_2FA) {
      status = '2FA';
    }
    
    // If login is successful, register device
    if (status === 'ALLOW' && !isKnown) {
      await registerDevice(walletAddress, fingerprint);
    }
    
    const processingTime = Date.now() - startTime;
    
    console.log(
      `[Security] ${walletAddress.substring(0, 10)}... | ` +
      `IP: ${ip} | Score: ${riskScore} | Status: ${status} | ` +
      `Time: ${processingTime}ms | Reasons: ${reasons.join('; ') || 'None'}`
    );
    
    return {
      riskScore,
      status,
      reasons: reasons.length > 0 ? reasons : ['No security concerns detected'],
      details: {
        ...details,
        processingTime,
        timestamp: new Date().toISOString(),
      },
    };
    
  } catch (error) {
    console.error('[Security] Error in checkLoginRisk:', error);
    
    // Fail-safe: Allow login but log the error
    return {
      riskScore: 0,
      status: 'ALLOW',
      reasons: ['Security check bypassed due to system error'],
      details: { error: error.message },
    };
  }
}

// ==================== UTILITY EXPORTS ====================

/**
 * Reset rate limits for testing/admin purposes
 */
async function resetRateLimits(identifier) {
  await rateLimit.reset(`ratelimit:ip:${identifier}`);
  await rateLimit.reset(`ratelimit:wallet:${identifier}`);
  console.log(`[Security] Rate limits reset for ${identifier}`);
}

/**
 * Blacklist an IP address
 */
async function blacklistIP(ip, durationSeconds = 86400) {
  const key = `blacklist:ip:${ip}`;
  await cache.set(key, { blacklisted: true, timestamp: Date.now() }, durationSeconds);
  console.log(`[Security] IP ${ip} blacklisted for ${durationSeconds}s`);
}

/**
 * Check if IP is blacklisted
 */
async function isIPBlacklisted(ip) {
  const key = `blacklist:ip:${ip}`;
  const blacklisted = await cache.get(key);
  return blacklisted !== null;
}

/**
 * Get security statistics
 */
async function getSecurityStats() {
  // This would be expanded with real metrics
  return {
    timestamp: new Date().toISOString(),
    message: 'Security system operational',
  };
}

module.exports = {
  checkLoginRisk,
  resetRateLimits,
  blacklistIP,
  isIPBlacklisted,
  getSecurityStats,
  CONFIG,
};
