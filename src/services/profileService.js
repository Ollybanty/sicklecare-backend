// The columns sent back for a profile and for health info
export const PROFILE_COLUMNS = `full_name, date_of_birth, gender, phone, address, city, state,
  emergency_contact_name, emergency_contact_relation, emergency_contact_email,
  emergency_contact_phone, created_at, updated_at`;

export const HEALTH_INFO_COLUMNS = `genotype, blood_group, other_conditions, allergies,
  baseline_hb, on_hydroxyurea, notes, created_at, updated_at`;

// The profile fields PATCH /profile may change. Anything else in the body is ignored.
export const EDITABLE_PROFILE_FIELDS = [
  'full_name',
  'date_of_birth',
  'gender',
  'phone',
  'address',
  'city',
  'state',
  'emergency_contact_name',
  'emergency_contact_relation',
  'emergency_contact_email',
  'emergency_contact_phone',
];
