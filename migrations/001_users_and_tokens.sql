-- Accounts, and the single use tokens in verify and reset emails.
--
-- How migrations work here: each file runs once, in number order, and is recorded in the
-- schema_migrations table (npm run db:migrate). Never edit a file that has already run on
-- someone's database. To change a table later, add a new file, e.g. 008_add_x_to_users.sql.

-- Keeps updated_at current. A trigger (below) calls it before every UPDATE, so no controller
-- has to remember to set it. NEW is the row as it's about to be saved.
CREATE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TABLE users (
  -- UUIDs instead of 1, 2, 3, so nobody can guess other users' ids. gen_random_uuid() is
  -- built into Postgres 13 and later.
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         text NOT NULL,
  password_hash text NOT NULL,
  -- Keep in step with ACCOUNT_TYPES in src/utils/constants.js
  account_type  text NOT NULL DEFAULT 'patient'
                CHECK (account_type IN ('patient', 'caregiver', 'donor')),
  is_verified   boolean NOT NULL DEFAULT false,
  is_active     boolean NOT NULL DEFAULT true,
  -- timestamptz stores a moment in time (saved as UTC), so it's right in any time zone
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- One account per email, ignoring case: Ade@x.com and ade@x.com are the same person.
-- A unique index on lower(email) does that. Still save emails lowercased in the code.
CREATE UNIQUE INDEX users_email_unique ON users (lower(email));

CREATE TRIGGER users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE email_tokens (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  -- REFERENCES makes this a foreign key: user_id must be a real user. ON DELETE CASCADE
  -- deletes the tokens when the user is deleted.
  user_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  purpose    text NOT NULL CHECK (purpose IN ('verify_email', 'reset_password')),
  -- SHA 256 of the token in the email, never the token itself (src/utils/token.js)
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  -- Set when the link is used, so it only works once
  used_at    timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Postgres doesn't index foreign keys by itself. "Find this user's tokens" needs one.
CREATE INDEX email_tokens_user_idx ON email_tokens (user_id);
