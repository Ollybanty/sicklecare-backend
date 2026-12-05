import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import app from './app.js';
import { isEmailConfigured } from './services/emailService.js';
import { startReminderJob } from './jobs/reminderJob.js';
import { startCleanupJob } from './jobs/cleanupJob.js';

async function start() {
  try {
    await connectDB();
  } catch (err) {
    console.error('Could not connect to PostgreSQL:', err.message);
    console.error('Is Postgres running, and does DATABASE_URL in .env point to it?');
    process.exit(1);
  }

  // Medication and appointment reminders, every minute
  startReminderJob();
  // Deletes expired logout and email tokens once a day
  startCleanupJob();

  if (env.isProduction && !isEmailConfigured) {
    console.warn(`Email is not set up (EMAIL_PROVIDER=${env.emailProvider}). Emails will fail.`);
  }

  app.listen(env.port, () => {
    console.log(
      env.isProduction
        ? `Server running on port ${env.port} (production)`
        : `Server running on http://localhost:${env.port} (${env.nodeEnv})`,
    );
  });
}

start();
