import 'dotenv/config';

// Stop early with a clear message if a required variable is missing
const required = ['DATABASE_URL', 'JWT_SECRET'];
const missing = required.filter((name) => !process.env[name]);

if (missing.length > 0) {
  console.error(`Missing environment variables: ${missing.join(', ')}`);
  console.error('Copy .env.example to .env and fill in the values.');
  process.exit(1);
}

export const env = {
  port: Number(process.env.PORT) || 4000,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  // How many proxies sit in front of the app (Render has one), so rate limits see the real IP
  trustProxy: Number(process.env.TRUST_PROXY ?? (process.env.NODE_ENV === 'production' ? 1 : 0)),

  // e.g. postgresql://localhost:5432/sicklecare on a laptop
  databaseUrl: process.env.DATABASE_URL,
  // Hosted databases (Render, Neon, Supabase) need SSL. A local one doesn't.
  databaseSsl: process.env.DATABASE_SSL === 'true',

  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',

  // gmail (SMTP, for laptops) or brevo (HTTPS API, for hosts that block SMTP)
  emailProvider: (process.env.EMAIL_PROVIDER || 'gmail').toLowerCase(),
  emailUser: process.env.EMAIL_USER || '',
  emailAppPassword: process.env.EMAIL_APP_PASSWORD || '',
  emailFromName: process.env.EMAIL_FROM_NAME || 'SickleCare',
  brevoApiKey: process.env.BREVO_API_KEY || '',

  // Links in emails (verify email, reset password) point here
  appUrl: (process.env.APP_URL || 'http://localhost:4000').replace(/\/$/, ''),

  groqApiKey: process.env.GROQ_API_KEY || '',
  openWeatherApiKey: process.env.OPENWEATHER_API_KEY || '',

  // /api/docs is off unless both are set
  docsUsername: process.env.DOCS_USERNAME || '',
  docsPassword: process.env.DOCS_PASSWORD || '',

  // Browsers on these addresses may call the API. Postman and mobile apps send no origin.
  corsOrigins: (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean),
};
