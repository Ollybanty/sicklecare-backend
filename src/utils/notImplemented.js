import { sendError } from './respond.js';

// Placeholder for unbuilt endpoints: delete the call when you build one
export function notImplemented(res) {
  return sendError(res, 501, 'NOT_IMPLEMENTED', 'This endpoint has not been built yet');
}
