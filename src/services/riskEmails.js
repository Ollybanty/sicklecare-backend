import { escapeHtml, layout } from './authEmails.js';

// Symptoms are left out on purpose, the user can share them if they want
export function crisisAlertMessage({ to, contactName, patientName }) {
  const greeting = contactName ? `Hi ${contactName},` : 'Hello,';
  const footer =
    `You're getting this because ${patientName} added you as their emergency contact on ` +
    'SickleCare. SickleCare does not diagnose conditions or replace medical advice.';

  return {
    to,
    subject: `SickleCare alert: please check on ${patientName}`,
    text:
      `${greeting}\n\n` +
      `${patientName} just checked their sickle cell crisis risk on SickleCare, and it came out high.\n\n` +
      `Please call or check on them soon. If they have severe pain or a fever, help them get to a hospital.\n\n` +
      footer,
    html: layout(
      `Please check on ${escapeHtml(patientName)}`,
      `<p>${escapeHtml(greeting)}</p>
  <p>${escapeHtml(patientName)} just checked their sickle cell crisis risk on SickleCare, and it came out <strong>high</strong>.</p>
  <p>Please call or check on them soon. If they have severe pain or a fever, help them get to a hospital.</p>`,
      escapeHtml(footer),
    ),
  };
}
