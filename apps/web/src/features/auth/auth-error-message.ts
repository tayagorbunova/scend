const TOO_MANY_REQUESTS = 429;

const FORM_FAILURE_MESSAGES = {
  "sign-in": "Could not sign in. Check your email and password and try again.",
  "sign-up":
    "Could not create your account. Check your details, or try signing in if you already have an account.",
};

export type AuthFormMode = keyof typeof FORM_FAILURE_MESSAGES;

export const NETWORK_ERROR_MESSAGE =
  "Could not reach the server. Check your connection and try again.";

export function getAuthErrorMessage(status: number, mode: AuthFormMode) {
  if (status === TOO_MANY_REQUESTS) {
    return "Too many attempts. Wait a moment and try again.";
  }

  return FORM_FAILURE_MESSAGES[mode];
}
