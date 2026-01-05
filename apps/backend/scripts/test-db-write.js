const { supabase } = require('../utils/db');

async function testDb() {
    console.log('🔍 Diagnostic: Testing Database Access...');

    try {
        // 1. Check if 'login_logs' table exists and can be written to
        console.log('1️⃣  Attempting to write to login_logs...');

        const { data, error } = await supabase.from('login_logs').insert({
            wallet_address: '0x000000000000000000000000000000000000dEaD',
            ip_address: '127.0.0.1',
            user_agent: 'DiagnosticScript',
            status: 'TEST_ENTRY',
            timestamp: new Date().toISOString()
        }).select();

        if (error) {
            console.error('❌ Write FAILED:', error);
            console.log('   Likely cause: Table "login_logs" does not exist in Supabase.');
            console.log('   Action: Create migration for login_logs.');
        } else {
            console.log('✅ Write SUCCESS:', data);

            // 2. Read it back
            const { data: readData, error: readError } = await supabase
                .from('login_logs')
                .select('*')
                .eq('status', 'TEST_ENTRY')
                .limit(1);

            if (readError) {
                console.error('❌ Read FAILED (RLS?):', readError);
            } else {
                console.log('✅ Read SUCCESS:', readData);
            }

            // Cleanup
            await supabase.from('login_logs').delete().eq('status', 'TEST_ENTRY');
        }

    } catch (err) {
        console.error('💥 Script Error:', err);
    }

    process.exit(0);
}

testDb();
