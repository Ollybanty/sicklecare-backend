import { sendError } from '../utils/respond.js';

// Runs when no route matched the request
export function notFound(req, res) {
  sendError(res, 404, 'ROUTE_NOT_FOUND', `Cannot ${req.method} ${req.originalUrl}`);
}
