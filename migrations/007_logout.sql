-- Logged out tokens. requireAuth refuses any token whose jti is here.
-- Rows are deleted by the cleanup job once the token has expired anyway.
CREATE TABLE revoked_tokens (
  jti         uuid PRIMARY KEY,
  user_id     uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  expires_at  timestamptz NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX revoked_tokens_expires_idx ON revoked_tokens (expires_at);

-- Set on password reset. requireAuth refuses every token issued before it.
ALTER TABLE users ADD COLUMN password_changed_at timestamptz;
