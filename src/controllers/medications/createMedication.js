// to be handled by: Oladele Ogunyemi
import { query } from '../../config/db.js';
import { MEDICATION_COLUMNS, MEDICATION_FIELDS } from '../../services/scheduleService.js';
import { AppError } from '../../utils/AppError.js';
import { buildInsert } from '../../utils/sql.js';
import { sendSuccess } from '../../utils/respond.js';

// Postgres error code for a failed CHECK rule
const CHECK_FAILED = '23514';

const lagosToday = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos' }).format(new Date());

// POST /api/v1/medications  (Patient or caregiver)
export async function createMedication(req, res) {
  // The table's default uses the server clock, often UTC, an hour behind Lagos
  const input = { start_date: lagosToday(), ...req.body };
  const { columns, placeholders, values } = buildInsert(MEDICATION_FIELDS, input, 2);

  let rows;
  try {
    ({ rows } = await query(
      `INSERT INTO medications (user_id, ${columns})
       VALUES ($1, ${placeholders})
       RETURNING ${MEDICATION_COLUMNS}`,
      [req.user.id, ...values],
    ));
  } catch (err) {
    // Only end_date sent, earlier than today's default start_date
    if (err.code === CHECK_FAILED) {
      throw new AppError(400, 'INVALID_DATES', 'end_date cannot be before start_date');
    }
    throw err;
  }

  sendSuccess(res, { status: 201, data: { medication: rows[0] }, message: 'Medication saved' });
}
