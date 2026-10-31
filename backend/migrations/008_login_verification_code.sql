-- Add login verification code fields for email-based 2FA at sign-in
ALTER TABLE users
ADD COLUMN IF NOT EXISTS login_code TEXT,
ADD COLUMN IF NOT EXISTS login_code_expires_at TIMESTAMPTZ;

-- Index for quick lookup of active login codes
CREATE INDEX IF NOT EXISTS idx_users_login_code
ON users(login_code)
WHERE login_code IS NOT NULL;
