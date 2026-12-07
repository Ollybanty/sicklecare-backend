// to be handled by: Orji Onyinyechi Lilian
// Emails for blood donor network requests.
import { escapeHtml, layout } from './authEmails.js';

export function donorRequestMessage({ to, bloodGroup, hospital, city, neededBy }) {
  return {
    to,
    subject: 'A blood donation request on SickleCare',
    text: `Hello,

A patient needs a blood donor with blood group ${bloodGroup}.

Hospital: ${hospital}
City: ${city}
Needed by: ${neededBy}

Please log in to your SickleCare account to accept or decline this request.

Thank you for supporting the SickleCare donor network.`,
    html: layout(
      'Blood donation request',
      `<p>Hello,</p>
      <p>A patient needs a blood donor with blood group <strong>${escapeHtml(bloodGroup)}</strong>.</p>
      <p><strong>Hospital:</strong> ${escapeHtml(hospital)}</p>
      <p><strong>City:</strong> ${escapeHtml(city)}</p>
      <p><strong>Needed by:</strong> ${escapeHtml(neededBy)}</p>
      <p>Please log in to your SickleCare account to accept or decline this request.</p>`,
      'Thank you for supporting the SickleCare donor network.',
    ),
  };
}
