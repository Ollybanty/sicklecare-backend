-- The blood donor network. Any account can sign up as a donor (a patient's relative, say),
-- and donor accounts can only do this.

CREATE TABLE donors (
  user_id          uuid PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  blood_group      text NOT NULL CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
  city             text NOT NULL,
  state            text,
  -- Donors can switch this off, e.g. after donating or when travelling
  is_available     boolean NOT NULL DEFAULT true,
  last_donated_on  date,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

-- The search is "available donors of these blood groups in this city"
CREATE INDEX donors_search_idx ON donors (blood_group, lower(city)) WHERE is_available;
CREATE TRIGGER donors_updated_at BEFORE UPDATE ON donors
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- A patient asking a donor for help. Nobody's contact details are shared until the donor
-- accepts (proposal section 10).
CREATE TABLE donor_requests (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  donor_id      uuid NOT NULL REFERENCES donors (user_id) ON DELETE CASCADE,
  blood_group   text NOT NULL,
  hospital      text NOT NULL,
  city          text NOT NULL,
  needed_by     date,
  message       text,
  -- Keep in step with DONOR_REQUEST_STATUS in src/utils/constants.js
  status        text NOT NULL DEFAULT 'pending'
                CHECK (status IN ('pending', 'accepted', 'declined', 'cancelled')),
  responded_at  timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  CHECK (patient_id <> donor_id)
);

CREATE INDEX donor_requests_patient_idx ON donor_requests (patient_id, created_at DESC);
CREATE INDEX donor_requests_donor_idx ON donor_requests (donor_id, created_at DESC);
-- At most one open request from a patient to the same donor. A partial unique index:
-- the rule only applies while the status is pending.
CREATE UNIQUE INDEX donor_requests_one_pending ON donor_requests (patient_id, donor_id)
  WHERE status = 'pending';
CREATE TRIGGER donor_requests_updated_at BEFORE UPDATE ON donor_requests
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
