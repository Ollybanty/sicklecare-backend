# SickleCare Backend: How We're Splitting the Work

We built the shared foundation first. The features are split into **4 blocks**. Each block is a set of files that belong together, so we can each work on our own block without getting in each other's way.

Every file still to be built already exists. It has a `// to be handled by:` line, the task, the rules and the tables it uses. Until it's built, the endpoint returns `501 NOT_IMPLEMENTED`.

---

## The shared foundation (already built)

| Part                                                       | Where                                                      |
| ---------------------------------------------------------- | ---------------------------------------------------------- |
| Project setup, config, `.env` loading                      | `src/config/env.js`                                        |
| PostgreSQL connection, `query()` and `withTransaction()`   | `src/config/db.js`                                         |
| Every table, with its rules and indexes, as SQL migrations | `migrations/`, run with `npm run db:migrate`               |
| Migration runner and dev reset                             | `scripts/migrate.js`, `scripts/resetDb.js`                 |
| Error handling, including Postgres errors                  | `src/middleware/errorHandler.js`, `src/utils/AppError.js`  |
| Login check and account type check                         | `src/middleware/auth.js` (`requireAuth`, `requirePatient`) |
| Validation, rate limits, request logging                   | `src/middleware/`                                          |
| Email sending (Gmail or Brevo)                             | `src/services/emailService.js`, `trySendEmail()`           |
| Groq client for the AI summary                             | `src/services/groqService.js`, `groqJson()`                |
| Tokens and links                                           | `src/utils/token.js`                                       |
| Fixed values and business rules                            | `src/utils/constants.js`                                   |
| Every route, wired to its controller with the right checks | `src/routes/`                                              |
| The reminder job (runs every minute)                       | `src/jobs/reminderJob.js`                                  |

---

## The blocks

### Block 1: Accounts, profile and medical records

| File                                                | Endpoint                         |
| --------------------------------------------------- | -------------------------------- |
| `src/controllers/auth/register.js`                  | `POST /auth/register`            |
| `src/controllers/auth/verifyEmail.js`               | `GET /auth/verify-email`         |
| `src/controllers/auth/resendVerification.js`        | `POST /auth/resend-verification` |
| `src/controllers/auth/login.js`                     | `POST /auth/login`               |
| `src/controllers/auth/logout.js`                    | `POST /auth/logout`              |
| `src/controllers/auth/forgotPassword.js`            | `POST /auth/forgot-password`     |
| `src/controllers/auth/resetPassword.js`             | `POST /auth/reset-password`      |
| `src/controllers/users/getMe.js`                    | `GET /users/me`                  |
| `src/controllers/users/deleteMe.js`                 | `DELETE /users/me`               |
| `src/controllers/profile/getProfile.js`             | `GET /profile`                   |
| `src/controllers/profile/updateProfile.js`          | `PATCH /profile`                 |
| `src/controllers/healthInfo/getHealthInfo.js`       | `GET /health-info`               |
| `src/controllers/healthInfo/updateHealthInfo.js`    | `PUT /health-info`               |
| `src/controllers/admissions/listAdmissions.js`      | `GET /admissions`                |
| `src/controllers/admissions/createAdmission.js`     | `POST /admissions`               |
| `src/controllers/admissions/updateAdmission.js`     | `PATCH /admissions/:id`          |
| `src/controllers/admissions/deleteAdmission.js`     | `DELETE /admissions/:id`         |
| `src/controllers/surgeries/listSurgeries.js`        | `GET /surgeries`                 |
| `src/controllers/surgeries/createSurgery.js`        | `POST /surgeries`                |
| `src/controllers/surgeries/updateSurgery.js`        | `PATCH /surgeries/:id`           |
| `src/controllers/surgeries/deleteSurgery.js`        | `DELETE /surgeries/:id`          |
| `src/controllers/transfusions/listTransfusions.js`  | `GET /transfusions`              |
| `src/controllers/transfusions/createTransfusion.js` | `POST /transfusions`             |
| `src/controllers/transfusions/updateTransfusion.js` | `PATCH /transfusions/:id`        |
| `src/controllers/transfusions/deleteTransfusion.js` | `DELETE /transfusions/:id`       |
| `src/controllers/reports/getHealthSummary.js`       | `GET /reports/health-summary`    |

**Build first:** everything else needs a real login to test. Start with register, verify email and login, then `GET /users/me`.

**Done when:** register sends a link, the link verifies the account, login returns a token, a wrong password and an unknown email get the same 401, and each user only ever sees their own records (a second user's id gets 404).

### Block 2: Symptoms, crises and the crisis warning

| File                                           | Endpoint                   |
| ---------------------------------------------- | -------------------------- |
| `src/controllers/symptoms/listSymptomLogs.js`  | `GET /symptoms`            |
| `src/controllers/symptoms/createSymptomLog.js` | `POST /symptoms`           |
| `src/controllers/symptoms/updateSymptomLog.js` | `PATCH /symptoms/:id`      |
| `src/controllers/symptoms/deleteSymptomLog.js` | `DELETE /symptoms/:id`     |
| `src/controllers/crises/listCrises.js`         | `GET /crises`              |
| `src/controllers/crises/createCrisis.js`       | `POST /crises`             |
| `src/controllers/crises/updateCrisis.js`       | `PATCH /crises/:id`        |
| `src/controllers/crises/deleteCrisis.js`       | `DELETE /crises/:id`       |
| `src/controllers/crisisRisk/getCrisisRisk.js`  | `GET /crisis-risk`         |
| `src/controllers/crisisRisk/listRiskChecks.js` | `GET /crisis-risk/history` |
| `src/controllers/ai/getSymptomSummary.js`      | `POST /ai/symptom-summary` |
| `src/controllers/sync/syncEntries.js`          | `POST /sync`               |
| `src/services/riskService.js`                  | the crisis warning rules   |
| `src/services/weatherService.js`               | OpenWeatherMap             |
| `test/riskService.test.js`                     | tests for the rules        |

**Depends on:** Block 1 for login, and a `city` in the profile for the weather.

**Done when:** the risk rules have passing tests, a high risk saves a `risk_checks` row and emails the emergency contact at most once a day, the AI summary never sends the name or contact details to Groq, and sending the same `POST /sync` twice saves nothing the second time.

### Block 3: Medications and appointments

| File                                                | Endpoint                          |
| --------------------------------------------------- | --------------------------------- |
| `src/controllers/medications/listMedications.js`    | `GET /medications`                |
| `src/controllers/medications/createMedication.js`   | `POST /medications`               |
| `src/controllers/medications/updateMedication.js`   | `PATCH /medications/:id`          |
| `src/controllers/medications/deleteMedication.js`   | `DELETE /medications/:id`         |
| `src/controllers/medications/listDoses.js`          | `GET /medications/doses`          |
| `src/controllers/medications/markDoseTaken.js`      | `PATCH /medications/doses/:id`    |
| `src/controllers/appointments/listAppointments.js`  | `GET /appointments`               |
| `src/controllers/appointments/createAppointment.js` | `POST /appointments`              |
| `src/controllers/appointments/updateAppointment.js` | `PATCH /appointments/:id`         |
| `src/controllers/appointments/deleteAppointment.js` | `DELETE /appointments/:id`        |
| `src/services/reminderService.js`                   | reminder emails, run every minute |

**Depends on:** Block 1 for login.

**Done when:** an appointment tomorrow gets exactly one reminder email, a medication with two times a day creates two doses a day (never duplicates, even with two servers), and a dose can be marked taken.

### Block 4: Blood donor network

| File                                            | Endpoint                    |
| ----------------------------------------------- | --------------------------- |
| `src/controllers/donors/saveDonorProfile.js`    | `PUT /donors/me`            |
| `src/controllers/donors/getDonorProfile.js`     | `GET /donors/me`            |
| `src/controllers/donors/leaveDonorNetwork.js`   | `DELETE /donors/me`         |
| `src/controllers/donors/searchDonors.js`        | `GET /donors/search`        |
| `src/controllers/donors/requestDonor.js`        | `POST /donors/:id/requests` |
| `src/controllers/donors/listDonorRequests.js`   | `GET /donor-requests`       |
| `src/controllers/donors/respondDonorRequest.js` | `PATCH /donor-requests/:id` |

**Depends on:** Block 1 for login and `health_info.blood_group`.

**Done when:** an O+ patient in Lagos finds O+ and O- donors in Lagos and nobody else, search results never include a name, email or phone, and contact details are shared only after a donor accepts.

---

## Who's building what

| Block                           | Built by               |
| ------------------------------- | ---------------------- |
| 1. Accounts and records         | Oladele Ogunyemi       |
| 2. Symptoms and crisis warning  | Oladele Ogunyemi       |
| 3. Medications and appointments | Oladele Ogunyemi       |
| 4. Donor network                | Orji Onyinyechi Lilian |

We agreed this split together. Block 1 is built first, because every other block needs a working login to test. The validation rules for any block can be written before then.

---

## Rules

1. **One feature per branch**, from the latest `dev`, e.g. `feat/auth`. Open a PR into `dev`. We review each other's PRs, and nobody merges their own.
2. **Keep the `// to be handled by:` line** at the top of each file. It's filled in for every block.
3. **Delete `return notImplemented(res);`** when you build an endpoint.
4. **Always pass values as params**, never inside the SQL text: `query('SELECT * FROM crises WHERE id = $1 AND user_id = $2', [id, req.user.id])`. Building SQL with `${}` from user input is how SQL injection happens.
5. **Each user sees only their own records:** every query on a user's records has `AND user_id = $n` with `req.user.id`. Someone else's record is a 404, never a 403.
6. **Never return `password_hash`.** Name the columns you SELECT from `users`.
7. **Several writes that belong together go in `withTransaction`**, e.g. a user and their profile.
8. **Never edit a migration that has run.** Add a new numbered file instead. On your own laptop, `npm run db:reset` starts clean.
9. **Replies:** use `sendSuccess(res, { data, message, pagination, status })` from `src/utils/respond.js`, which sends `{ success: true, data, message? }`. For errors, `throw new AppError(status, 'CODE', 'Message')`, and the error handler sends `{ success: false, error: { code, message } }`. No try/catch needed (Express 5).
10. **Use the constants:** `RULES.RISK_WINDOW_HOURS`, `BLOOD_GROUPS` and so on, never typed numbers or lists.
11. **Format before you push:** `npm run format`.
12. **Never commit `.env`.**
