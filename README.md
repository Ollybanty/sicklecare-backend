# SickleCare Backend

A REST API that helps people living with Sickle Cell Disease keep their health records in one place, log symptoms, get an early warning before a possible crisis, get medication and appointment reminders, and find blood donors.

Personal capstone project for the TechCrush Backend Development programme, built together by Oladele Ogunyemi and Orji Onyinyechi Lilian.

> SickleCare supports self management and record keeping. It does not diagnose conditions or replace medical advice. In a crisis or emergency, contact a healthcare professional or go to a hospital.

## Tech stack

| Part             | Technology                                                |
| ---------------- | --------------------------------------------------------- |
| Runtime          | Node.js 26, Express 5                                     |
| Database         | PostgreSQL, through `pg` with plain SQL (no ORM)          |
| Auth             | JWT, passwords hashed with bcryptjs                       |
| Validation       | express-validator                                         |
| Reminders        | node-cron, every minute                                   |
| External APIs    | Email (Gmail or Brevo), Groq (AI summary), OpenWeatherMap |
| Testing and docs | node:test, Swagger (OpenAPI), this README                 |

## Getting started

1. **Install PostgreSQL.** On a Mac, the easiest way is [Postgres.app](https://postgresapp.com): drag it to Applications, open it and click Initialize. To use `psql` in the terminal, add its tools to your PATH once:

   ```bash
   sudo mkdir -p /etc/paths.d && echo /Applications/Postgres.app/Contents/Versions/latest/bin | sudo tee /etc/paths.d/postgresapp
   ```

   Then open a new terminal.

2. **Create the database:**

   ```bash
   createdb sicklecare
   ```

3. **Install packages and set up `.env`:**

   ```bash
   npm install
   cp .env.example .env
   ```

   Fill in `JWT_SECRET` (the file shows how to generate one). Email, Groq and OpenWeatherMap can stay empty while you develop: emails are printed in the terminal instead.

4. **Create the tables, then start the server:**

   ```bash
   npm run db:migrate
   npm run dev
   ```

   Check it at http://localhost:4000/api/v1/health.

## API docs (Swagger)

Every built endpoint is documented in [`docs/openapi.yaml`](docs/openapi.yaml) and shown at:

```
http://localhost:4000/api/docs
```

The page asks for a username and password. Set `DOCS_USERNAME` and `DOCS_PASSWORD` in `.env` to turn it on (the docs are off while either is empty). Ten wrong logins lock that IP out for 15 minutes. Share the login privately, never in the repo.

- **Trying endpoints:** log in with `POST /auth/login`, click **Authorize**, and paste the token.
- **Postman:** import `http://localhost:4000/api/docs/openapi.json` (with the same login) to get a ready made collection.
- **Adding an endpoint:** update `docs/openapi.yaml` in the same PR, then restart the server to see it.

## Scripts

| Command              | What it does                                                   |
| -------------------- | -------------------------------------------------------------- |
| `npm run dev`        | Start with nodemon, restarting on every save                   |
| `npm start`          | Start without nodemon (production)                             |
| `npm run db:migrate` | Run the migrations that haven't run yet                        |
| `npm run db:status`  | List which migrations have run                                 |
| `npm run db:reset`   | Delete every table and run all migrations again (laptops only) |
| `npm test`           | Run the tests in `test/`                                       |
| `npm run format`     | Format the code with Prettier                                  |

## Project structure

```
migrations/          SQL files that create the tables, run in number order
scripts/             migrate.js and resetDb.js
src/
  app.js             Express setup and middleware
  server.js          connects to Postgres, starts the reminder job and the server
  config/            env.js (settings from .env), db.js (the connection pool)
  controllers/       one file per endpoint, grouped by feature
  jobs/              the reminder job
  middleware/        auth, errors, validation, rate limits, logging
  routes/            which URL goes to which controller, with its checks
  services/          email, Groq, weather, crisis risk rules, reminders
  utils/             constants, AppError, tokens, pagination
  validators/        express-validator rules
test/                node:test files
```

## Working with PostgreSQL

The tables live in `migrations/`, as plain SQL with comments that explain each choice. Each file runs once and is recorded in the `schema_migrations` table. To change a table, add a new file such as `007_add_x.sql`. Never edit one that has already run.

To look inside the database:

```bash
psql sicklecare
```

| In psql                        | Shows                             |
| ------------------------------ | --------------------------------- |
| `\dt`                          | all tables                        |
| `\d symptom_logs`              | a table's columns, rules, indexes |
| `SELECT * FROM users LIMIT 5;` | some rows (end SQL with `;`)      |
| `\x`                           | switch to one column per line     |
| `\q`                           | quit                              |

[TablePlus](https://tableplus.com) or [Postico](https://eggerapps.at/postico2/) give you the same in a window.

## API overview

All paths start with `/api/v1`. Most need `Authorization: Bearer <token>` from login.

| Area                | Endpoints                                                                                                                                                                             |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Auth                | `POST /auth/register`, `GET /auth/verify-email`, `POST /auth/login`, `POST /auth/logout`, `POST /auth/forgot-password`, `POST /auth/reset-password`, `POST /auth/resend-verification` |
| Account and profile | `GET /users/me`, `DELETE /users/me`, `GET/PATCH /profile`                                                                                                                             |
| Health information  | `GET/PUT /health-info`                                                                                                                                                                |
| Medical history     | `/admissions`, `/surgeries`, `/transfusions` (list, create, edit, delete)                                                                                                             |
| Symptoms and crises | `/symptoms`, `/crises` (list, create, edit, delete), `GET /crisis-risk`, `GET /crisis-risk/history`                                                                                   |
| Reminders           | `/medications`, `/appointments` (list, create, edit, delete), `GET /medications/doses`, `PATCH /medications/doses/:id`                                                                |
| Donor network       | `GET/PUT/DELETE /donors/me`, `GET /donors/search`, `POST /donors/:id/requests`, `GET /donor-requests`, `PATCH /donor-requests/:id`                                                    |
| AI and reports      | `POST /ai/symptom-summary`, `GET /reports/health-summary`                                                                                                                             |
| Offline sync        | `POST /sync`                                                                                                                                                                          |

Every reply starts with `success`:

```json
{ "success": true, "data": { ... }, "message": "..." }
{ "success": false, "error": { "code": "...", "message": "..." } }
```

`data` is `null` when there is nothing to return, and `message` only appears when it has something useful to say. Lists also have `pagination`, and validation errors have `error.details` with one entry per field.

## How the crisis warning works

`GET /crisis-risk` adds up points from the user's recent logs, the weather in their profile's city, and any recent crisis (proposal section 7). Each factor counts once, however many logs show it.

| Factor                                    | Looks at      | Points |
| ----------------------------------------- | ------------- | ------ |
| Pain 7 or more out of 10                  | last 48 hours | 3      |
| Pain 4 to 6 (only without severe pain)    | last 48 hours | 1      |
| Fever, 38°C or above                      | last 48 hours | 3      |
| Tiredness or weakness 7 or more out of 10 | last 48 hours | 1      |
| Water intake under 1.5 litres             | last 48 hours | 1      |
| High stress                               | last 2 weeks  | 1      |
| Injury or trauma                          | last 2 weeks  | 1      |
| Mosquito bites                            | last 2 weeks  | 1      |
| Weather under 18°C or over 35°C           | right now     | 1      |
| A crisis that started in the last 3 weeks | last 3 weeks  | 2      |

**0 to 2 is low, 3 to 5 is medium, 6 or more is high.** Severe pain or a fever alone gives medium, and the two together give high.

Every check returns self care steps. A medium risk also says to check again later, and a high risk adds "take your prescribed pain relief" and "if the pain is severe or you have a fever, go to the hospital now". A high risk emails the emergency contact, at most once every 24 hours. The email only says the risk is high and asks them to check in: it leaves out the symptoms.

If the weather can't be fetched (no city, no API key, or OpenWeatherMap is down), the check still works from the symptoms alone. Every check is saved, and `GET /crisis-risk/history` lists them.

The rules are in `src/services/riskService.js`, with no database calls, so `test/riskService.test.js` can test each one. To change a number, change `POINTS` or `THRESHOLDS` there and run `npm test`.

## How the AI symptom summary works

`POST /ai/symptom-summary` sends the user's recent symptom logs and crises to Groq and returns a plain language summary to show a doctor, a few patterns, and general self care tips (proposal feature 12). Nothing is saved.

- **Body:** `{ "days": 14 }` is optional, from 7 to 30, and defaults to 14. At most the 120 newest logs are sent.
- **What the AI sees:** dates, pain and where, temperature, fatigue, water, sleep, stress, trauma, mosquito bites, and each crisis's dates, severity, triggers and whether there was hospital care. Never the name, email, phone, address, notes or treatment, since free text could hold personal details.
- **What it's told:** describe only what the logs show, never diagnose or suggest medication changes, and point to a doctor or hospital after a fever of 38°C or pain of 7 or more.
- **Reply:** `summary`, `patterns` (up to 5), `tips` (up to 5), `period`, `logs_used`, `crises_used` and the disclaimer.
- **Errors:** 400 `NO_SYMPTOM_LOGS` when there's nothing to summarise, and 503 when Groq isn't set up, is over its limit, or fails. Each user gets 10 summaries an hour.

The prompt lives in `src/services/aiSummaryService.js`.

## How offline sync works

When the app is offline it keeps new symptom logs and crises on the device. Back online, it sends them all to `POST /sync` as `{ "symptoms": [...], "crises": [...] }`, at most 200 entries at once (proposal feature 13).

- **client_id:** the app gives every entry a UUID when it's made, and sends the same one on every retry. The tables have a unique `client_id`, so an entry sent twice is only saved once.
- **Fields:** the same as `POST /symptoms` and `POST /crises`, with the same checks. `logged_at` is required here, since leaving it out would record the time of syncing instead.
- **One bad entry doesn't block the rest.** The reply counts what was `saved`, `already_saved` and `failed`. `entries` gives each saved entry's server `id`, which the app needs to edit or delete it later. `errors` gives the list, position, field and message for each entry that failed.
- **Retrying is safe:** sending the same batch again gives `already_saved` with the same ids.

## How reminders work

A job inside the server runs every minute (`src/jobs/reminderJob.js`) and sends two kinds of reminder email. All times are Lagos time.

- **Appointments:** one email 24 hours before, or within a minute if the appointment is sooner than that. Moving an appointment gives the new time its own reminder.
- **Medications:** one email at each time in `times`, while the medication is active and between its start and end dates. Medications due at the same time go in one email. Each reminder creates a dose that the user can mark as taken with `PATCH /medications/doses/:id`.
- **Never twice:** an appointment is claimed and marked as sent in one statement (`FOR UPDATE SKIP LOCKED`), and each dose is unique per medication and time. So even two servers running at once send each reminder only once.
- **Catching up:** if the server was busy or restarting, doses from the last 10 minutes still get their reminder. Older ones are skipped.
- **Failed emails** are logged and not retried, so a broken email setup never sends the same reminder over and over.

The job only runs while the server is awake. On a host that puts the app to sleep when it's idle (like Render's free plan), reminders stop while it sleeps. Keep the app awake with a paid plan or an uptime pinger before relying on reminders.

## How the donor network works

Any account can join as a blood donor with `PUT /donors/me`, and `donor` accounts can only do this. Patients and caregivers search for donors and ask them for help (proposal feature 9).

- **Search:** `GET /donors/search` lists donors in a city whose blood group can give to the patient's, using the standard ABO and RhD chart (`COMPATIBLE_DONORS` in `src/utils/constants.js`). Donors who switched `is_available` off, closed their account, or donated in the last 3 months are left out. The blood group and city default to the patient's own. In a URL, send `A+` as `A%2B`.
- **Privacy:** search only shows the blood group, city, state and last donation date. Names, phones and emails are shared only after a donor accepts, both in the emails and in `GET /donor-requests`.
- **Requests:** `POST /donors/:id/requests` emails the donor. The donor must pass the same checks as search, so a hidden donor can't be asked by id either. A patient can send 5 requests a day, and only one pending request to the same donor at a time.
- **Answers:** with `PATCH /donor-requests/:id`, the donor can `accept` or `decline`, and the patient can `cancel`. Only a pending request can change. On accept, both sides get an email with the other's name, phone (when saved) and email.

A match here only means the donor is worth asking. People with Sickle Cell Disease often need extra matching at the hospital, so it never means the blood is safe to transfuse.

The rules for which donors can be asked are in `src/services/donorRules.js`, and `test/donors.test.js` tests the chart, the validators and the emails.

## Team

See [TASKS.md](TASKS.md) for how we split the work, and the rules we both follow.
