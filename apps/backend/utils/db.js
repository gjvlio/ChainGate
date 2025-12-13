const { createClient } = require("@supabase/supabase-js");
const Redis = require("ioredis");
require("dotenv").config();

// Initialize Supabase Client
// We use the Service Role Key for backend operations to bypass RLS if necessary,
// or standard Anon key if RLS is properly configured for the backend user.
// For this architecture, assuming admin privileges are needed for user management.
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing Supabase credentials in .env");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Initialize Redis Client
const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";
const redis = new Redis(redisUrl);

redis.on("connect", () => {
  console.log("Connected to Redis");
});

redis.on("error", (err) => {
  console.error("Redis connection error:", err);
});

module.exports = {
  supabase,
  redis,
};
