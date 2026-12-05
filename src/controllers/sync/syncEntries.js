// to be handled by: Oladele Ogunyemi
import { withTransaction } from '../../config/db.js';
import { CRISIS_FIELDS, SYMPTOM_LOG_FIELDS } from '../../services/trackingService.js';
import { checkEntry, syncCrisisRules, syncSymptomRules } from '../../validators/syncValidators.js';
import { sendSuccess } from '../../utils/respond.js';
import { buildInsert } from '../../utils/sql.js';

// table only comes from here, never the request, so it's safe in the SQL
const LISTS = [
  { name: 'symptoms', table: 'symptom_logs', fields: SYMPTOM_LOG_FIELDS, rules: syncSymptomRules },
  { name: 'crises', table: 'crises', fields: CRISIS_FIELDS, rules: syncCrisisRules },
];

// POST /api/v1/sync  (Patient or caregiver)
// Sending the same entries again saves nothing new, so retrying is safe
export async function syncEntries(req, res) {
  const userId = req.user.id;

  const toSave = [];
  const errors = [];
  for (const list of LISTS) {
    const entries = req.body?.[list.name] ?? [];
    for (const [index, entry] of entries.entries()) {
      const { data, field, message } = await checkEntry(entry, list.rules);
      if (data) {
        toSave.push({ list, index, data });
      } else {
        const clientId = typeof entry?.client_id === 'string' ? entry.client_id : null;
        errors.push({ list: list.name, index, client_id: clientId, field, message });
      }
    }
  }

  const results = [];
  await withTransaction(async (client) => {
    const conflicts = [];
    for (const item of toSave) {
      const { list, data } = item;
      const { columns, placeholders, values } = buildInsert(list.fields, data, 3);
      // No row back means the client_id already exists
      const { rows } = await client.query(
        `INSERT INTO ${list.table} (user_id, client_id, ${columns})
         VALUES ($1, $2, ${placeholders})
         ON CONFLICT (client_id) DO NOTHING
         RETURNING id`,
        [userId, data.client_id, ...values],
      );
      if (rows[0]) results.push(resultFor(item, rows[0].id, 'saved'));
      else conflicts.push(item);
    }

    // client_id is unique across all users, so check the existing row is really theirs
    for (const list of LISTS) {
      const mine = conflicts.filter((item) => item.list === list);
      if (mine.length === 0) continue;

      const { rows } = await client.query(
        `SELECT id, client_id FROM ${list.table}
         WHERE user_id = $1 AND client_id = ANY($2::uuid[])`,
        [userId, mine.map((item) => item.data.client_id)],
      );
      const idByClientId = new Map(rows.map((row) => [row.client_id, row.id]));

      for (const item of mine) {
        const id = idByClientId.get(item.data.client_id);
        if (id) {
          results.push(resultFor(item, id, 'already_saved'));
        } else {
          errors.push({
            list: list.name,
            index: item.index,
            client_id: item.data.client_id,
            field: 'client_id',
            message: 'This client_id is already in use. Make a new one',
          });
        }
      }
    }
  });

  const byPosition = (a, b) => a.list.localeCompare(b.list) || a.index - b.index;
  results.sort(byPosition);
  errors.sort(byPosition);

  sendSuccess(res, {
    data: {
      saved: results.filter((r) => r.status === 'saved').length,
      already_saved: results.filter((r) => r.status === 'already_saved').length,
      failed: errors.length,
      entries: results,
      errors,
    },
  });
}

const resultFor = ({ list, index, data }, id, status) => ({
  list: list.name,
  index,
  client_id: data.client_id,
  id,
  status,
});
