import { ApiError } from "./api-error";

const UNAUTHORIZED = 401;
const SESSION_EXPIRED_MESSAGE = "Your session has expired. Please sign in again.";

export type MessagesByCode = Partial<Record<string, string>>;

export function findApiErrorMessage(error: Error, messagesByCode: MessagesByCode) {
  if (!(error instanceof ApiError)) {
    return null;
  }

  if (error.status === UNAUTHORIZED) {
    return SESSION_EXPIRED_MESSAGE;
  }

  return (error.code && messagesByCode[error.code]) || null;
}

export function getApiErrorMessage(error: Error, messagesByCode: MessagesByCode, fallback: string) {
  return findApiErrorMessage(error, messagesByCode) ?? fallback;
}
