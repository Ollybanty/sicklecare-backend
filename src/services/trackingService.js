// Columns sent back, and the only fields a client may set. client_id belongs to POST /sync.

export const SYMPTOM_LOG_COLUMNS = `id, logged_at, pain_level, pain_locations, temperature_c,
  fatigue_level, water_intake_ml, sleep_hours, high_stress, had_trauma, mosquito_bites, notes,
  created_at, updated_at`;
export const SYMPTOM_LOG_FIELDS = [
  'logged_at',
  'pain_level',
  'pain_locations',
  'temperature_c',
  'fatigue_level',
  'water_intake_ml',
  'sleep_hours',
  'high_stress',
  'had_trauma',
  'mosquito_bites',
  'notes',
];

export const CRISIS_COLUMNS = `id, started_at, ended_at, severity, triggers, treatment,
  hospital_care, notes, created_at, updated_at`;
export const CRISIS_FIELDS = [
  'started_at',
  'ended_at',
  'severity',
  'triggers',
  'treatment',
  'hospital_care',
  'notes',
];
