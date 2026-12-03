// to be handled by: Oladele Ogunyemi
// Sends the reminder emails. Called every minute by src/jobs/reminderJob.js.
//
// Task: build sendDueReminders().
//
// Appointments:
//   - Find appointments where reminder_sent_at IS NULL and scheduled_at is between now and
//     now + RULES.APPOINTMENT_REMINDER_HOURS_BEFORE hours. JOIN users for the email.
//   - Email each one with trySendEmail, then UPDATE appointments SET reminder_sent_at = now().
//   - A good way to claim rows so two servers never send the same reminder:
//       UPDATE appointments SET reminder_sent_at = now()
//       WHERE id IN (SELECT id FROM appointments WHERE ... FOR UPDATE SKIP LOCKED)
//       RETURNING *
//
// Medication doses:
//   - For each active medication (is_active, start_date <= today, end_date empty or >= today),
//     each time in `times` that falls in the last few minutes is a due dose.
//     Times are Lagos times: today's date + the time, in Africa/Lagos.
//   - INSERT INTO medication_doses (medication_id, user_id, scheduled_for, reminder_sent_at)
//     ... ON CONFLICT (medication_id, scheduled_for) DO NOTHING RETURNING id
//     Only email when a row came back: that's how the UNIQUE stops double reminders.
//
// Never throw: log failures and carry on, so one bad email can't stop the others.
//
// Spec: proposal features 10 and 11
export async function sendDueReminders() {}
