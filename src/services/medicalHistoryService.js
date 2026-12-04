// Columns sent back, and the only fields a client may set, for each medical history table

export const ADMISSION_COLUMNS = `id, hospital, reason, admitted_on, discharged_on, notes,
  created_at, updated_at`;
export const ADMISSION_FIELDS = ['hospital', 'reason', 'admitted_on', 'discharged_on', 'notes'];

export const SURGERY_COLUMNS = `id, procedure_name, hospital, surgery_date, notes,
  created_at, updated_at`;
export const SURGERY_FIELDS = ['procedure_name', 'hospital', 'surgery_date', 'notes'];

export const TRANSFUSION_COLUMNS = `id, transfused_on, hospital, units, reason, reactions,
  created_at, updated_at`;
export const TRANSFUSION_FIELDS = ['transfused_on', 'hospital', 'units', 'reason', 'reactions'];
