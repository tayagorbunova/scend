import { useSyncExternalStore } from "react";
import { endSession, readSession, startSession, subscribeToSession } from "@/fake-api/session";

type AuthResult = {
  error: { status: number; code?: string } | null;
};

type SignInFields = {
  email: string;
  password: string;
};

type SignUpFields = SignInFields & {
  name: string;
};

const AUTH_DELAY_MS = 300;
const NO_ERROR: AuthResult = { error: null };

function wait() {
  return new Promise((resolve) => setTimeout(resolve, AUTH_DELAY_MS));
}

async function refetch() {}

export const authClient = {
  useSession() {
    const data = useSyncExternalStore(subscribeToSession, readSession);

    return { data, isPending: false, error: null, refetch };
  },
  signIn: {
    async email({ email }: SignInFields): Promise<AuthResult> {
      await wait();
      startSession(email);

      return NO_ERROR;
    },
  },
  signUp: {
    async email({ name, email }: SignUpFields): Promise<AuthResult> {
      await wait();
      startSession(email, name);

      return NO_ERROR;
    },
  },
  async signOut(): Promise<AuthResult> {
    await wait();
    endSession();

    return NO_ERROR;
  },
};
