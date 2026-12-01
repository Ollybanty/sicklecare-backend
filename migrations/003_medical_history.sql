-- Hospital admissions, surgeries and blood transfusions. A user has many of each, so each
-- row has its own id plus user_id (a one to many relationship).

CREATE TABLE admissions (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  hospital       text NOT NULL,
  reason         text NOT NULL,
  admitted_on    date NOT NULL,
  discharged_on  date,
  notes          text,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  -- A rule across two columns. NULL passes, so an admission can still be open.
  CHECK (discharged_on IS NULL OR discharged_on >= admitted_on)
);

-- Lists are "this user's rows, newest first", so the index matches that exactly
CREATE INDEX admissions_user_idx ON admissions (user_id, admitted_on DESC);
CREATE TRIGGER admissions_updated_at BEFORE UPDATE ON admissions
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE surgeries (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  procedure_name text NOT NULL,
  hospital      text,
  surgery_date  date NOT NULL,
  notes         text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX surgeries_user_idx ON surgeries (user_id, surgery_date DESC);
CREATE TRIGGER surgeries_updated_at BEFORE UPDATE ON surgeries
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE transfusions (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  transfused_on   date NOT NULL,
  hospital        text,
  units           smallint NOT NULL DEFAULT 1 CHECK (units BETWEEN 1 AND 20),
  reason          text,
  reactions       text,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX transfusions_user_idx ON transfusions (user_id, transfused_on DESC);
CREATE TRIGGER transfusions_updated_at BEFORE UPDATE ON transfusions
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
