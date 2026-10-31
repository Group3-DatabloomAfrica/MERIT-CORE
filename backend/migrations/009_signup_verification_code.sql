-- Add signup verification code fields for email-based confirmation at registration
ALTER TABLE users
ADD COLUMN IF NOT EXISTS signup_code TEXT,
ADD COLUMN IF NOT EXISTS signup_code_expires_at TIMESTAMPTZ;

-- Index for quick lookup of active signup codes
CREATE INDEX IF NOT EXISTS idx_users_signup_code
ON users(signup_code)
WHERE signup_code IS NOT NULL;
