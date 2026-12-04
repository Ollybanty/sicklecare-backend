import cron from 'node-cron';
import { query } from '../config/db.js';

// Daily at 3am Lagos time: deletes expired logout tokens, and email tokens
// used or expired more than a week ago
export function startCleanupJob() {
  cron.schedule(
    '0 3 * * *',
    async () => {
      try {
        const revoked = await query('DELETE FROM revoked_tokens WHERE expires_at < now()');
        const tokens = await query(
          `DELETE FROM email_tokens
           WHERE coalesce(used_at, expires_at) < now() - interval '7 days'`,
        );
        console.log(`Cleanup: ${revoked.rowCount} revoked tokens, ${tokens.rowCount} email tokens`);
      } catch (err) {
        console.error('Cleanup job failed:', err.message);
      }
    },
    { timezone: 'Africa/Lagos' },
  );
}
