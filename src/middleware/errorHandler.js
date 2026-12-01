import { AppError } from '../utils/AppError.js';

// Postgres error codes we turn into a clear 4xx. Every pg error has err.code, a 5 character
// code from the Postgres docs ("Appendix A. PostgreSQL Error Codes").
const PG = {
  UNIQUE: '23505', // a UNIQUE column or index already has this value
  FOREIGN_KEY: '23503', // e.g. user_id points to a user that doesn't exist
  NOT_NULL: '23502', // a NOT NULL column was left empty
  CHECK: '23514', // a CHECK rule failed, e.g. pain_level 11
  INVALID_TEXT: '22P02', // text that can't become the column's type, e.g. a bad uuid
};

// Formats every error as { error: { code, message } }. Express 5 sends errors thrown in
// async handlers here, so controllers need no try/catch.
export function errorHandler(err, req, res, next) {
  // Invalid JSON body
  if (err.type === 'entity.parse.failed') {
    return sendError(res, 400, 'INVALID_JSON', 'Your JSON is not valid');
  }

  // Body over the limit set in app.js
  if (err.type === 'entity.too.large') {
    return sendError(res, 413, 'PAYLOAD_TOO_LARGE', 'Request body is too large');
  }

  // Errors we threw on purpose
  if (err instanceof AppError) {
    return sendError(res, err.status, err.code, err.message);
  }

  // A rule in the database stopped the change. Validators should catch most of these first,
  // so these are the safety net.
  switch (err.code) {
    case PG.UNIQUE: {
      // err.detail looks like: Key (lower(email))=(ade@x.com) already exists.
      const field = /Key \((?:lower\()?(\w+)/.exec(err.detail ?? '')?.[1] ?? 'value';
      return sendError(res, 409, 'DUPLICATE_VALUE', `This ${field} is already in use`);
    }
    case PG.FOREIGN_KEY:
      return sendError(res, 400, 'INVALID_REFERENCE', 'A linked record does not exist');
    case PG.NOT_NULL:
      return sendError(res, 400, 'VALIDATION_ERROR', `${err.column} is required`);
    case PG.CHECK:
      return sendError(res, 400, 'VALIDATION_ERROR', 'One of the values is not allowed');
    case PG.INVALID_TEXT:
      return sendError(res, 400, 'INVALID_VALUE', 'One of the values has the wrong format');
  }

  // Anything else is a bug: log it and hide the details from the client
  console.error(err);
  return sendError(res, 500, 'INTERNAL_ERROR', 'Something went wrong on the server');
}

function sendError(res, status, code, message) {
  return res.status(status).json({ error: { code, message } });
}
