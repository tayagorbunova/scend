export class ApiError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`The API answered with status ${status}.`);
    this.name = "ApiError";
    this.status = status;
  }
}
