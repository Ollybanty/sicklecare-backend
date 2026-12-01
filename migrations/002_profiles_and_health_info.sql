-- Biodata and health information. One row each per user, so user_id is the primary key
-- (a one to one relationship) instead of a separate id.

CREATE TABLE profiles (
  user_id                     uuid PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  -- For a caregiver account, these are the details of the person they care for
  full_name                   text NOT NULL,
  date_of_birth               date,
  gender                      text CHECK (gender IN ('male', 'female')),
  phone                       text,
  address                     text,
  -- Used for the weather part of the crisis warning, and the donor search
  city                        text,
  state                       text,
  emergency_contact_name      text,
  emergency_contact_relation  text,
  emergency_contact_email     text,
  emergency_contact_phone     text,
  created_at                  timestamptz NOT NULL DEFAULT now(),
  updated_at                  timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE health_info (
  user_id              uuid PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  -- Keep in step with GENOTYPES and BLOOD_GROUPS in src/utils/constants.js
  genotype             text CHECK (genotype IN ('SS', 'SC', 'SBeta0', 'SBetaPlus', 'SD', 'AS', 'AA', 'Other')),
  blood_group          text CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  -- text[] is a Postgres array: a list of strings in one column, e.g. {asthma,"leg ulcer"}.
  -- Fine for short lists we only show back. Anything we'd search or join on gets its own table.
  other_conditions     text[] NOT NULL DEFAULT '{}',
  allergies            text[] NOT NULL DEFAULT '{}',
  -- Usual haemoglobin in g/dL. numeric(4,1) means up to 4 digits, 1 after the point: 7.5
  baseline_hb          numeric(4, 1) CHECK (baseline_hb > 0 AND baseline_hb < 25),
  on_hydroxyurea       boolean NOT NULL DEFAULT false,
  notes                text,
  created_at           timestamptz NOT NULL DEFAULT now(),
  updated_at           timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER health_info_updated_at BEFORE UPDATE ON health_info
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
