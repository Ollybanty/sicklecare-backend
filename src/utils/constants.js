// Fixed values used across the app. The database has CHECK constraints with the same lists
// (see migrations/), so if you change one here, add a migration that changes it there too.

export const ACCOUNT_TYPES = {
  PATIENT: 'patient', // living with SCD, manages their own records
  CAREGIVER: 'caregiver', // a parent or carer managing the records of someone with SCD
  DONOR: 'donor', // only joins the blood donor network, has no health records
};

export const GENOTYPES = ['SS', 'SC', 'SBeta0', 'SBetaPlus', 'SD', 'AS', 'AA', 'Other'];

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

// Who can give red cells to whom (the standard ABO and RhD chart). Key: the patient's group.
// People with SCD often need extra matching at the hospital, so a match here only means
// "worth asking", never "safe to transfuse". The disclaimer says so.
export const COMPATIBLE_DONORS = {
  'O-': ['O-'],
  'O+': ['O+', 'O-'],
  'A-': ['A-', 'O-'],
  'A+': ['A+', 'A-', 'O+', 'O-'],
  'B-': ['B-', 'O-'],
  'B+': ['B+', 'B-', 'O+', 'O-'],
  'AB-': ['AB-', 'A-', 'B-', 'O-'],
  'AB+': ['AB+', 'AB-', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-'],
};

export const TOKEN_PURPOSES = {
  VERIFY_EMAIL: 'verify_email',
  RESET_PASSWORD: 'reset_password',
};

export const CRISIS_SEVERITY = ['mild', 'moderate', 'severe'];

export const RISK_LEVELS = { LOW: 'low', MEDIUM: 'medium', HIGH: 'high' };

export const DONOR_REQUEST_STATUS = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  DECLINED: 'declined',
  CANCELLED: 'cancelled',
};

export const RULES = {
  PASSWORD_MIN_LENGTH: 8,
  BCRYPT_ROUNDS: 10,
  VERIFY_EMAIL_TOKEN_HOURS: 24,
  RESET_PASSWORD_TOKEN_MINUTES: 30,

  // Crisis warning (see src/services/riskService.js)
  // Pain, fever, tiredness and water
  RISK_WINDOW_HOURS: 48,
  // Stress, trauma and mosquito bites
  RISK_ACTIVITY_DAYS: 14,
  RECENT_CRISIS_DAYS: 21,
  // The emergency contact is emailed at most once in this many hours, so a user who checks
  // their risk five times in an evening doesn't send five alarming emails
  EMERGENCY_ALERT_COOLDOWN_HOURS: 24,

  // AI symptom summary. MAX_LOGS keeps one request inside Groq's free token limit.
  AI_SUMMARY_DEFAULT_DAYS: 14,
  AI_SUMMARY_MIN_DAYS: 7,
  AI_SUMMARY_MAX_DAYS: 30,
  AI_SUMMARY_MAX_LOGS: 120,

  APPOINTMENT_REMINDER_HOURS_BEFORE: 24,
  // A dose reminder goes out this many minutes before the dose time
  DOSE_REMINDER_MINUTES_BEFORE: 0,
  // Doses missed while the server was busy still go out if they're this recent
  DOSE_CATCH_UP_MINUTES: 10,

  // A patient can send at most this many donor requests a day
  DONOR_REQUESTS_PER_DAY: 5,
  // Months a donor rests after giving blood before they can be asked again
  DONOR_REST_MONTHS: 3,

  // The most entries one POST /sync can carry
  SYNC_MAX_ITEMS: 200,
};

// Pagination defaults for list endpoints
export const PAGE = { DEFAULT_LIMIT: 20, MAX_LIMIT: 100 };

// Proposal section 12
export const DISCLAIMER =
  'SickleCare supports self-management and record keeping. It does not diagnose conditions ' +
  'or replace medical advice. In a crisis or emergency, contact a healthcare professional or ' +
  'go to a hospital.';
