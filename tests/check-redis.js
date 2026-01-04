/**
 * Quick Redis Connection Check
 * Run this first to ensure Redis is properly configured
 */

const { redis, cache } = require('../utils/redis');

async function checkRedis() {
  console.log('\n🔍 Checking Redis connection...\n');
  
  try {
    // Test 1: Ping
    console.log('1️⃣  Testing Redis PING...');
    const pong = await redis.ping();
    console.log(`   ✅ Response: ${pong}`);
    
    // Test 2: Set/Get
    console.log('\n2️⃣  Testing SET/GET...');
    await cache.set('test:hello', 'world', 10);
    const value = await cache.get('test:hello');
    console.log(`   ✅ Stored: 'world', Retrieved: '${value}'`);
    
    // Test 3: Increment
    console.log('\n3️⃣  Testing INCR (rate limiting)...');
    const count1 = await cache.increment('test:counter', 10);
    const count2 = await cache.increment('test:counter', 10);
    console.log(`   ✅ Counter: ${count1} → ${count2}`);
    
    // Test 4: TTL
    console.log('\n4️⃣  Testing TTL...');
    const ttl = await cache.ttl('test:counter');
    console.log(`   ✅ TTL: ${ttl} seconds remaining`);
    
    // Cleanup
    await cache.del('test:hello');
    await cache.del('test:counter');
    
    console.log('\n✅ All Redis tests passed!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ Redis is properly configured');
    console.log('✅ Ready to run security tests');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Redis connection failed!\n');
    console.error('Error:', error.message);
    console.error('\nTroubleshooting:');
    console.error('1. Make sure Redis is running:');
    console.error('   - Windows: redis-server (or via Docker)');
    console.error('   - Docker: docker run -d -p 6379:6379 redis:alpine');
    console.error('2. Check your .env file has Redis configuration');
    console.error('3. Verify Redis is listening on localhost:6379\n');
    process.exit(1);
  }
}

checkRedis();
