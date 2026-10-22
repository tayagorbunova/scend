import { ApiError } from "./api-error";

const UNAUTHORIZED = 401;
const SESSION_EXPIRED_MESSAGE = "Your session has expired. Please sign in again.";

export type MessagesByCode = Partial<Record<string, string>>;

export function getApiErrorMessage(error: Error, messagesByCode: MessagesByCode, fallback: string) {
  if (!(error instanceof ApiError)) {
    return fallback;
  }

  if (error.status === UNAUTHORIZED) {
    return SESSION_EXPIRED_MESSAGE;
  }

  return (error.code && messagesByCode[error.code]) || fallback;
}
