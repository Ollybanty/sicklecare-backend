// to be handled by: Oladele Ogunyemi
// Sends the reminder emails. Called every minute by src/jobs/reminderJob.js.
import { query } from '../config/db.js';
import { RULES } from '../utils/constants.js';
import { trySendEmail } from './emailService.js';
import { appointmentReminderMessage, doseReminderMessage } from './reminderEmails.js';

// Never throws, and a problem with one kind of reminder can't stop the other
export async function sendDueReminders() {
  const results = await Promise.allSettled([sendAppointmentReminders(), sendDoseReminders()]);
  for (const result of results) {
    if (result.status === 'rejected') console.error('Reminders failed:', result.reason.message);
  }
}

// Claims and marks appointments in one statement. SKIP LOCKED means two servers never pick
// the same one. Marked before sending, so a failed email is logged, not retried every minute.
export async function sendAppointmentReminders() {
  const { rows } = await query(
    `WITH due AS (
       SELECT a.id
       FROM appointments a
       JOIN users u ON u.id = a.user_id
       WHERE a.reminder_sent_at IS NULL
         AND u.is_active
         AND a.scheduled_at > now()
         AND a.scheduled_at <= now() + make_interval(hours => $1)
       ORDER BY a.scheduled_at
       LIMIT 500
       FOR UPDATE OF a SKIP LOCKED
     )
     UPDATE appointments a
     SET reminder_sent_at = now()
     FROM due, users u
     LEFT JOIN profiles p ON p.user_id = u.id
     WHERE a.id = due.id AND u.id = a.user_id
     RETURNING a.id, a.user_id, a.title, a.location, a.scheduled_at, u.email,
               COALESCE(p.full_name, 'there') AS full_name`,
    [RULES.APPOINTMENT_REMINDER_HOURS_BEFORE],
  );

  for (const row of rows) {
    await trySendEmail(
      appointmentReminderMessage({
        to: row.email,
        fullName: row.full_name,
        title: row.title,
        location: row.location,
        scheduledAt: row.scheduled_at,
      }),
      { label: 'appointment reminder', userId: row.user_id },
    );
  }
  return rows.length;
}

// Yesterday is checked too, so a 23:58 dose isn't lost just after midnight. The UNIQUE on
// (medication_id, scheduled_for) with ON CONFLICT DO NOTHING means only the first run to
// insert a dose gets it back, so no dose is ever sent twice.
export async function sendDoseReminders() {
  const { rows } = await query(
    `WITH lagos AS (
       SELECT (now() AT TIME ZONE 'Africa/Lagos')::date AS today
     ),
     due AS (
       SELECT m.id AS medication_id, m.user_id,
              (d.day + t.time) AT TIME ZONE 'Africa/Lagos' AS scheduled_for,
              m.created_at
       FROM medications m
       JOIN users u ON u.id = m.user_id AND u.is_active
       CROSS JOIN unnest(m.times) AS t(time)
       CROSS JOIN lagos
       CROSS JOIN LATERAL (VALUES (lagos.today), (lagos.today - 1)) AS d(day)
       WHERE m.is_active
         AND d.day >= m.start_date
         AND (m.end_date IS NULL OR d.day <= m.end_date)
     ),
     inserted AS (
       INSERT INTO medication_doses (medication_id, user_id, scheduled_for, reminder_sent_at)
       SELECT medication_id, user_id, scheduled_for, now()
       FROM due
       WHERE scheduled_for - make_interval(mins => $1) <= now()
         AND scheduled_for - make_interval(mins => $1) > now() - make_interval(mins => $2)
         -- A dose time that had already passed when the medication was added doesn't count
         AND scheduled_for >= created_at
       ON CONFLICT (medication_id, scheduled_for) DO NOTHING
       RETURNING medication_id, user_id, scheduled_for
     )
     SELECT i.user_id, i.scheduled_for, m.name, m.dose, u.email,
            COALESCE(p.full_name, 'there') AS full_name
     FROM inserted i
     JOIN medications m ON m.id = i.medication_id
     JOIN users u ON u.id = i.user_id
     LEFT JOIN profiles p ON p.user_id = u.id
     ORDER BY i.user_id, i.scheduled_for, m.name`,
    [RULES.DOSE_REMINDER_MINUTES_BEFORE, RULES.DOSE_CATCH_UP_MINUTES],
  );

  // One email per user per dose time, listing every medication due then
  const groups = new Map();
  for (const row of rows) {
    const key = `${row.user_id} ${row.scheduled_for.toISOString()}`;
    if (!groups.has(key)) groups.set(key, { ...row, doses: [] });
    groups.get(key).doses.push({ name: row.name, dose: row.dose });
  }

  for (const group of groups.values()) {
    await trySendEmail(
      doseReminderMessage({
        to: group.email,
        fullName: group.full_name,
        scheduledFor: group.scheduled_for,
        doses: group.doses,
      }),
      { label: 'dose reminder', userId: group.user_id },
    );
  }
  return groups.size;
}
