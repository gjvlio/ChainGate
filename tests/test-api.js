/**
 * API Test Script - Test ChainGate Security with Running Server
 * Usage: node test-api.js
 */

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[36m',
  gray: '\x1b[90m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

const BASE_URL = 'http://localhost:3000';

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ==================== TEST API ====================

async function testHealthCheck() {
  log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'blue');
  log('🧪 TEST: Server Health Check', 'blue');
  log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'blue');
  
  try {
    const response = await fetch(BASE_URL);
    const text = await response.text();
    
    log(`Status: ${response.status}`, 'gray');
    log(`Response: ${text}`, 'gray');
    
    if (response.ok) {
      log('✅ Server is running!', 'green');
      return true;
    } else {
      log('❌ Server returned error', 'red');
      return false;
    }
  } catch (error) {
    log(`❌ Cannot connect to server: ${error.message}`, 'red');
    log('\nMake sure to start the server first:', 'yellow');
    log('  pnpm run dev', 'yellow');
    return false;
  }
}

async function testGetNonce() {
  log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'blue');
  log('🧪 TEST: Get Nonce', 'blue');
  log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'blue');
  
  try {
    const response = await fetch(`${BASE_URL}/api/auth/nonce`);
    const data = await response.json();
    
    log(`Status: ${response.status}`, 'gray');
    log(`Nonce: ${data.nonce}`, 'gray');
    
    if (response.ok && data.nonce) {
      log('✅ Nonce generated successfully!', 'green');
      return data.nonce;
    } else {
      log('❌ Failed to get nonce', 'red');
      return null;
    }
  } catch (error) {
    log(`❌ Error: ${error.message}`, 'red');
    return null;
  }
}

async function testRateLimiting() {
  log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'blue');
  log('🧪 TEST: Rate Limiting (15 rapid requests)', 'blue');
  log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'blue');
  
  let successCount = 0;
  let blockedCount = 0;
  
  for (let i = 1; i <= 15; i++) {
    try {
      const response = await fetch(`${BASE_URL}/api/auth/nonce`);
      const data = await response.json();
      
      if (response.ok) {
        successCount++;
        log(`  Request ${i}: ✅ Success`, 'green');
      } else {
        blockedCount++;
        log(`  Request ${i}: 🚫 ${data.error || 'Blocked'}`, 'red');
      }
      
      await sleep(50); // Small delay
    } catch (error) {
      log(`  Request ${i}: ❌ Error: ${error.message}`, 'red');
    }
  }
  
  log(`\nResults: ${successCount} succeeded, ${blockedCount} blocked`, 'gray');
  
  if (blockedCount > 0) {
    log('✅ Rate limiting is working!', 'green');
  } else {
    log('⚠️  Rate limiting not triggered (may need more attempts)', 'yellow');
  }
}

async function testBotDetection() {
  log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'blue');
  log('🧪 TEST: Bot Detection (Bot User-Agent)', 'blue');
  log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'blue');
  
  try {
    // Test with bot user agent
    const response = await fetch(`${BASE_URL}/api/auth/nonce`, {
      headers: {
        'User-Agent': 'python-requests/2.28.0'
      }
    });
    
    const data = await response.json();
    
    log(`Status: ${response.status}`, 'gray');
    log(`Response: ${JSON.stringify(data, null, 2)}`, 'gray');
    
    // Note: Nonce endpoint doesn't block bots, but verify endpoint does
    log('ℹ️  Bot detection happens during /verify, not /nonce', 'yellow');
    log('✅ Endpoint accessible', 'green');
  } catch (error) {
    log(`❌ Error: ${error.message}`, 'red');
  }
}

async function testProtectedRoute() {
  log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'blue');
  log('🧪 TEST: Protected Route (No JWT)', 'blue');
  log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'blue');
  
  try {
    const response = await fetch(`${BASE_URL}/api/protected`);
    const data = await response.json();
    
    log(`Status: ${response.status}`, 'gray');
    log(`Response: ${JSON.stringify(data, null, 2)}`, 'gray');
    
    if (response.status === 401 || response.status === 403) {
      log('✅ Protected route is secured (401/403 expected)', 'green');
    } else {
      log('⚠️  Protected route may not be properly secured', 'yellow');
    }
  } catch (error) {
    log(`❌ Error: ${error.message}`, 'red');
  }
}

async function testMultipleIPs() {
  log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'blue');
  log('🧪 TEST: Different User-Agents (Device Fingerprinting)', 'blue');
  log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'blue');
  
  const userAgents = [
    { name: 'Chrome', ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0' },
    { name: 'Firefox', ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:109.0) Gecko/20100101 Firefox/121.0' },
    { name: 'Safari', ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15' },
    { name: 'Bot', ua: 'python-requests/2.28.0' }
  ];
  
  for (const { name, ua } of userAgents) {
    try {
      const response = await fetch(`${BASE_URL}/api/auth/nonce`, {
        headers: { 'User-Agent': ua }
      });
      
      const data = await response.json();
      
      if (response.ok) {
        log(`  ${name}: ✅ ${data.nonce?.substring(0, 20)}...`, 'green');
      } else {
        log(`  ${name}: 🚫 Blocked`, 'red');
      }
    } catch (error) {
      log(`  ${name}: ❌ Error`, 'red');
    }
    
    await sleep(100);
  }
  
  log('✅ Different devices tested', 'green');
}

async function testServerPerformance() {
  log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'blue');
  log('🧪 TEST: Server Performance (5 requests)', 'blue');
  log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'blue');
  
  const times = [];
  
  for (let i = 1; i <= 5; i++) {
    const start = Date.now();
    
    try {
      await fetch(`${BASE_URL}/api/auth/nonce`);
      const time = Date.now() - start;
      times.push(time);
      log(`  Request ${i}: ${time}ms`, 'gray');
    } catch (error) {
      log(`  Request ${i}: Error`, 'red');
    }
    
    await sleep(200);
  }
  
  if (times.length > 0) {
    const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
    const min = Math.min(...times);
    const max = Math.max(...times);
    
    log(`\nAverage: ${avg}ms | Min: ${min}ms | Max: ${max}ms`, 'blue');
    
    if (avg < 100) {
      log('✅ Excellent performance!', 'green');
    } else if (avg < 300) {
      log('✅ Good performance', 'green');
    } else {
      log('⚠️  Performance could be improved', 'yellow');
    }
  }
}

// ==================== RUN ALL TESTS ====================

async function runTests() {
  console.log('\n');
  log('╔════════════════════════════════════════════════════════╗', 'blue');
  log('║         🧪 CHAINGATE API TESTS (LIVE SERVER) 🧪       ║', 'blue');
  log('╚════════════════════════════════════════════════════════╝', 'blue');
  
  // Check if server is running
  const serverRunning = await testHealthCheck();
  
  if (!serverRunning) {
    log('\n⚠️  Please start the server first: pnpm run dev\n', 'yellow');
    process.exit(1);
  }
  
  // Run tests
  await testGetNonce();
  await testProtectedRoute();
  await testMultipleIPs();
  await testServerPerformance();
  await testBotDetection();
  await testRateLimiting();
  
  // Summary
  log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'blue');
  log('✅ API Testing Complete!', 'green');
  log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'blue');
  
  log('\nNext steps:', 'yellow');
  log('1. Test with real wallet signatures', 'gray');
  log('2. Monitor server logs for security events', 'gray');
  log('3. Check Redis cache: docker exec chaingate-redis redis-cli KEYS "*"', 'gray');
  log('4. View rate limits: docker exec chaingate-redis redis-cli GET "ratelimit:ip:127.0.0.1"', 'gray');
  console.log('\n');
}

// Run if executed directly
if (require.main === module) {
  runTests().catch(console.error);
}

module.exports = { runTests };
