// to be handled by: Orji Onyinyechi Lilian
// Emails for blood donor network requests.
import { escapeHtml, layout } from './authEmails.js';

const THANKS = 'Thank you for supporting the SickleCare donor network.';

// Email is always included, since the phone may not be saved
export const contactLines = ({ name, phone, email }) => [
  ['Name', name],
  ['Phone', phone || 'Not saved'],
  ['Email', email],
];

const asText = (lines) => lines.map(([label, value]) => `${label}: ${value}`).join('\n');
const asHtml = (lines) =>
  lines.map(([label, value]) => `<p><strong>${label}:</strong> ${escapeHtml(value)}</p>`).join('');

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

${THANKS}`,
    html: layout(
      'Blood donation request',
      `<p>Hello,</p>
      <p>A patient needs a blood donor with blood group <strong>${escapeHtml(bloodGroup)}</strong>.</p>
      <p><strong>Hospital:</strong> ${escapeHtml(hospital)}</p>
      <p><strong>City:</strong> ${escapeHtml(city)}</p>
      <p><strong>Needed by:</strong> ${escapeHtml(neededBy)}</p>
      <p>Please log in to your SickleCare account to accept or decline this request.</p>`,
      THANKS,
    ),
  };
}

// To the patient, with the donor's contact details
export function requestAcceptedMessage({ to, patientName, donor }) {
  const lines = contactLines(donor);
  return {
    to,
    subject: 'Your blood donor request was accepted',
    text: `Hello ${patientName},

A donor accepted your request. Please contact them to arrange the donation.

${asText(lines)}

SickleCare`,
    html: layout(
      'Donor request accepted',
      `<p>Hello ${escapeHtml(patientName)},</p>
      <p>A donor accepted your request. Please contact them to arrange the donation.</p>
      ${asHtml(lines)}`,
      'SickleCare donor network',
    ),
  };
}

// To the donor, with the patient's contact details
export function youAcceptedMessage({ to, donorName, patient, hospital }) {
  const lines = [...contactLines(patient), ['Hospital', hospital]];
  return {
    to,
    subject: 'You accepted a blood donation request',
    text: `Hello ${donorName},

Thank you for accepting this request. The patient has your contact details too.

${asText(lines)}

SickleCare`,
    html: layout(
      'Request accepted',
      `<p>Hello ${escapeHtml(donorName)},</p>
      <p>Thank you for accepting this request. The patient has your contact details too.</p>
      ${asHtml(lines)}`,
      THANKS,
    ),
  };
}

export function requestDeclinedMessage({ to, patientName }) {
  return {
    to,
    subject: 'Update on your blood donor request',
    text: `Hello ${patientName},

Unfortunately, this donor is unable to help with your request. Please search for another available donor.

SickleCare`,
    html: layout(
      'Donor request update',
      `<p>Hello ${escapeHtml(patientName)},</p>
      <p>Unfortunately, this donor is unable to help with your request.</p>
      <p>Please search for another available donor.</p>`,
      'SickleCare donor network',
    ),
  };
}
