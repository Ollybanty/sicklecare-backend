-- Medications with their daily dose times, each scheduled dose, and clinic appointments.

CREATE TABLE medications (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  name        text NOT NULL,        -- e.g. Folic acid
  dose        text NOT NULL,        -- e.g. 5 mg, 1 tablet
  -- The times of day to take it, e.g. {08:00,20:00}. time has no date or time zone.
  -- They're Lagos times (the reminder job works in Africa/Lagos).
  times       time[] NOT NULL CHECK (cardinality(times) BETWEEN 1 AND 6),
  start_date  date NOT NULL DEFAULT current_date,
  end_date    date,                 -- empty means "until I stop it"
  is_active   boolean NOT NULL DEFAULT true,
  notes       text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  CHECK (end_date IS NULL OR end_date >= start_date)
);

CREATE INDEX medications_user_idx ON medications (user_id);
CREATE TRIGGER medications_updated_at BEFORE UPDATE ON medications
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- One row per dose that was due: the reminder job creates it when it sends the reminder,
-- and the user marks it taken. Gives a record of doses taken and missed.
CREATE TABLE medication_doses (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  medication_id     uuid NOT NULL REFERENCES medications (id) ON DELETE CASCADE,
  user_id           uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  scheduled_for     timestamptz NOT NULL,
  reminder_sent_at  timestamptz,
  taken_at          timestamptz,
  -- The job runs every minute. This stops it creating (and emailing) the same dose twice.
  UNIQUE (medication_id, scheduled_for)
);

CREATE INDEX medication_doses_user_idx ON medication_doses (user_id, scheduled_for DESC);

CREATE TABLE appointments (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  title             text NOT NULL,    -- e.g. Haematology clinic review
  location          text,
  scheduled_at      timestamptz NOT NULL,
  notes             text,
  -- Set by the reminder job, so each appointment gets one reminder
  reminder_sent_at  timestamptz,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX appointments_user_idx ON appointments (user_id, scheduled_at);
-- A partial index: only rows still waiting for a reminder. Small, and exactly what the
-- reminder job asks for every minute.
CREATE INDEX appointments_reminder_due_idx ON appointments (scheduled_at)
  WHERE reminder_sent_at IS NULL;
CREATE TRIGGER appointments_updated_at BEFORE UPDATE ON appointments
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
