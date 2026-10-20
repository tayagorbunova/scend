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
