import cron from 'node-cron';
import { sendDueReminders } from '../services/reminderService.js';

let running = false;

// Every minute, Lagos time. If one run is still going when the next minute starts, that
// minute is skipped instead of two runs sending the same reminders.
export function startReminderJob() {
  cron.schedule(
    '* * * * *',
    async () => {
      if (running) return;
      running = true;
      try {
        await sendDueReminders();
      } catch (err) {
        console.error('Reminder job failed:', err.message);
      } finally {
        running = false;
      }
    },
    { timezone: 'Africa/Lagos' },
  );
}
