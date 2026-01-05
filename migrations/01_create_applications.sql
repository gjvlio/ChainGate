-- Create applications table for OAuth clients
CREATE TABLE IF NOT EXISTS applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id TEXT NOT NULL UNIQUE,
  client_secret TEXT NOT NULL,
  name TEXT NOT NULL,
  redirect_uris TEXT[] NOT NULL,
  owner_wallet TEXT NOT NULL, -- references users(wallet_address) logically
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Add constraint to ensure redirect_uris is not empty
  CONSTRAINT applications_redirect_uris_check CHECK (array_length(redirect_uris, 1) > 0)
);

-- Index for faster lookups by client_id
CREATE INDEX IF NOT EXISTS idx_applications_client_id ON applications(client_id);
