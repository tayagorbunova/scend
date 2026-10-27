import { ApiError } from "@/lib/api/api-error";

const FORBIDDEN = 403;
const TOO_MANY_REQUESTS = 429;
const FIRST_SERVER_ERROR = 500;

const FORM_FAILURE_MESSAGES = {
  "sign-in": "Could not sign in. Check your email and password and try again.",
  "sign-up":
    "Could not create your account. Check your details, or try signing in if you already have an account.",
};

export type AuthFormMode = keyof typeof FORM_FAILURE_MESSAGES;

export function getAuthFormErrorMessage(error: Error, mode: AuthFormMode) {
  if (!(error instanceof ApiError)) {
    return "Could not reach the server. Check your connection and try again.";
  }

  if (error.status === TOO_MANY_REQUESTS) {
    return "Too many attempts. Wait a moment and try again.";
  }

  if (error.status === FORBIDDEN || error.status >= FIRST_SERVER_ERROR) {
    return "Something went wrong. Please try again.";
  }

  return FORM_FAILURE_MESSAGES[mode];
}

export function getSignOutErrorMessage(error: Error) {
  if (!(error instanceof ApiError)) {
    return "Could not reach the server. Please try signing out again.";
  }

  return "Could not sign out. Please try again.";
}
