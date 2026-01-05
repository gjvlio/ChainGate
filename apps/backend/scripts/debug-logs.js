const { supabase } = require('../utils/db');

async function debugLogs() {
    console.log('🔍 Debug: Checking login_logs table...');

    try {
        const { data, error } = await supabase
            .from('login_logs')
            .select('*')
            .order('timestamp', { ascending: false });

        if (error) {
            console.error('❌ Query Failed:', error);
        } else {
            console.log(`✅ Found ${data.length} rows in login_logs:`);
            data.forEach(row => {
                console.log(`   - [${row.status}] ${row.timestamp} | Wallet: ${row.wallet_address}`);
            });

            if (data.length === 0) {
                console.log('   (Table is empty)');
            }
        }

        // Also check Users to make sure our attacker exists
        const { count: userCount } = await supabase
            .from('users')
            .select('*', { count: 'exact', head: true });
        console.log(`\n✅ Total Users: ${userCount}`);

    } catch (err) {
        console.error('💥 Script Error:', err);
    }

    process.exit(0);
}

debugLogs();
