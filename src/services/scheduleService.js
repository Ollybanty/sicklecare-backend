// to be handled by: Oladele Ogunyemi
// Columns sent back, and the only fields a client may set. reminder_sent_at is set by the job.

// to_char gives "08:00" instead of pg's "08:00:00"
export const MEDICATION_COLUMNS = `id, name, dose,
  ARRAY(SELECT to_char(t, 'HH24:MI') FROM unnest(times) AS t ORDER BY t) AS times,
  start_date, end_date, is_active, notes, created_at, updated_at`;
export const MEDICATION_FIELDS = [
  'name',
  'dose',
  'times',
  'start_date',
  'end_date',
  'is_active',
  'notes',
];

// d is medication_doses and m is medications in the queries that use this
export const DOSE_COLUMNS = `d.id, d.medication_id, m.name, m.dose, d.scheduled_for,
  d.reminder_sent_at, d.taken_at, d.taken_at IS NOT NULL AS taken`;

export const APPOINTMENT_COLUMNS = `id, title, location, scheduled_at, notes, reminder_sent_at,
  created_at, updated_at`;
export const APPOINTMENT_FIELDS = ['title', 'location', 'scheduled_at', 'notes'];
