// Every reply goes through these two, so the shape is the same everywhere:
//   success: { success: true, data, message?, pagination? }
//   failure: { success: false, error: { code, message, details? } }

// message and pagination only appear when given
export function sendSuccess(res, { data = null, message, pagination, status = 200 } = {}) {
  return res.status(status).json({
    success: true,
    data,
    ...(message && { message }),
    ...(pagination && { pagination }),
  });
}

// details is for validation errors: one { field, message } per rule that failed
export function sendError(res, status, code, message, details) {
  return res.status(status).json({
    success: false,
    error: { code, message, ...(details && { details }) },
  });
}
