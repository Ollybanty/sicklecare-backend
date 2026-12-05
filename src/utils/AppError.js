// Thrown on purpose, e.g. throw new AppError(404, 'CRISIS_NOT_FOUND', 'Crisis not found')
export class AppError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}
