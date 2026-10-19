const TOO_MANY_REQUESTS = 429;

const FAILURE_MESSAGES = {
  "sign-in": "Could not sign in. Check your email and password and try again.",
};

export const NETWORK_ERROR_MESSAGE =
  "Could not reach the server. Check your connection and try again.";

export function getAuthErrorMessage(status: number, action: keyof typeof FAILURE_MESSAGES) {
  if (status === TOO_MANY_REQUESTS) {
    return "Too many attempts. Wait a moment and try again.";
  }

  return FAILURE_MESSAGES[action];
}
