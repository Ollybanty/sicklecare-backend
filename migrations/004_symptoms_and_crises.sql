-- The daily symptom log, crisis episodes, and every crisis risk check.

CREATE TABLE symptom_logs (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  -- When the symptoms were felt, which can be earlier than when they were saved (offline)
  logged_at        timestamptz NOT NULL DEFAULT now(),
  pain_level       smallint NOT NULL CHECK (pain_level BETWEEN 0 AND 10),
  pain_locations   text[] NOT NULL DEFAULT '{}',
  temperature_c    numeric(3, 1) CHECK (temperature_c BETWEEN 30 AND 45),
  fatigue_level    smallint CHECK (fatigue_level BETWEEN 0 AND 10),
  water_intake_ml  integer CHECK (water_intake_ml BETWEEN 0 AND 10000),
  sleep_hours      numeric(3, 1) CHECK (sleep_hours BETWEEN 0 AND 24),
  -- Triggers the crisis warning looks at (proposal section 7)
  high_stress      boolean NOT NULL DEFAULT false,
  had_trauma       boolean NOT NULL DEFAULT false,
  mosquito_bites   boolean NOT NULL DEFAULT false,
  notes            text,
  -- Made by the phone or browser for an entry saved offline. POST /sync sends it again if
  -- the connection drops halfway, and this UNIQUE stops the entry being saved twice.
  client_id        uuid UNIQUE,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX symptom_logs_user_idx ON symptom_logs (user_id, logged_at DESC);
CREATE TRIGGER symptom_logs_updated_at BEFORE UPDATE ON symptom_logs
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE crises (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  started_at      timestamptz NOT NULL,
  ended_at        timestamptz,
  -- Keep in step with CRISIS_SEVERITY in src/utils/constants.js
  severity        text NOT NULL CHECK (severity IN ('mild', 'moderate', 'severe')),
  triggers        text[] NOT NULL DEFAULT '{}',
  treatment       text,
  hospital_care   boolean NOT NULL DEFAULT false,
  notes           text,
  client_id       uuid UNIQUE,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  CHECK (ended_at IS NULL OR ended_at >= started_at)
);

CREATE INDEX crises_user_idx ON crises (user_id, started_at DESC);
CREATE TRIGGER crises_updated_at BEFORE UPDATE ON crises
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- One row per GET /crisis-risk. Keeps a history the user can look back on, and tells us
-- when the emergency contact was last emailed (RULES.EMERGENCY_ALERT_COOLDOWN_HOURS).
CREATE TABLE risk_checks (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id            uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  score              smallint NOT NULL,
  level              text NOT NULL CHECK (level IN ('low', 'medium', 'high')),
  -- jsonb stores JSON that Postgres can search inside. Good for "which factors added
  -- points" and the weather we saw, which differ from check to check.
  factors            jsonb NOT NULL DEFAULT '[]',
  weather            jsonb,
  contact_alerted    boolean NOT NULL DEFAULT false,
  created_at         timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX risk_checks_user_idx ON risk_checks (user_id, created_at DESC);
