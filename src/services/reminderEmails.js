// to be handled by: Oladele Ogunyemi
import { escapeHtml, layout } from './authEmails.js';

const FOOTER = "You're getting this because you set up this reminder on SickleCare.";

// Always Lagos time, whatever the server's clock
const dateParts = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Africa/Lagos',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
const timeOnly = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Africa/Lagos',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
// Built from parts, since Node versions differ on commas in the full date style
export const formatAppointmentTime = (date) => {
  const part = Object.fromEntries(dateParts.formatToParts(date).map((p) => [p.type, p.value]));
  return `${part.weekday} ${part.day} ${part.month} ${part.year} at ${timeOnly.format(date)}`;
};
export const formatDoseTime = (date) => timeOnly.format(date);

export function appointmentReminderMessage({ to, fullName, title, location, scheduledAt }) {
  const when = formatAppointmentTime(scheduledAt);
  const where = location ? ` at ${location}` : '';
  return {
    to,
    subject: `Reminder: ${title} on ${when}`,
    text:
      `Hi ${fullName},\n\n` +
      `This is a reminder of your appointment: ${title}${where}, on ${when}.\n\n` +
      `Take your health records along if you can. SickleCare's health report is a quick way to share them.\n\n` +
      FOOTER,
    html: layout(
      'Appointment reminder',
      `<p>Hi ${escapeHtml(fullName)},</p>
  <p>This is a reminder of your appointment:</p>
  <p><strong>${escapeHtml(title)}</strong>${escapeHtml(where)}<br>${escapeHtml(when)}</p>
  <p>Take your health records along if you can. SickleCare's health report is a quick way to share them.</p>`,
      FOOTER,
    ),
  };
}

// doses: [{ name, dose }], everything due at that time
export function doseReminderMessage({ to, fullName, scheduledFor, doses }) {
  const time = formatDoseTime(scheduledFor);
  const lines = doses.map((d) => `${d.name}, ${d.dose}`);
  return {
    to,
    subject:
      doses.length === 1
        ? `Time for your ${doses[0].name} (${time})`
        : `Time for your ${time} medications`,
    text:
      `Hi ${fullName},\n\n` +
      `It's time for your ${time} dose:\n${lines.map((line) => `- ${line}`).join('\n')}\n\n` +
      `Mark it as taken in SickleCare to keep your record up to date.\n\n` +
      FOOTER,
    html: layout(
      'Medication reminder',
      `<p>Hi ${escapeHtml(fullName)},</p>
  <p>It's time for your ${escapeHtml(time)} dose:</p>
  <ul>${lines.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}</ul>
  <p>Mark it as taken in SickleCare to keep your record up to date.</p>`,
      FOOTER,
    ),
  };
}
