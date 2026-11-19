export class ApiError extends Error {
  readonly status: number;

  readonly code: string | null;

  constructor(status: number, code: string | null = null) {
    super(`The API answered with status ${status}${code ? ` (${code})` : ""}.`);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

const NOT_FOUND_STATUSES = new Set([400, 404]);

export function isNotFoundError(error: unknown) {
  return error instanceof ApiError && NOT_FOUND_STATUSES.has(error.status);
}
