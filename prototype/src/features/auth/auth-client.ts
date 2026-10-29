import type { Session } from "@scend/contracts";
import { useSyncExternalStore } from "react";

type AuthResult = {
  error: { status: number } | null;
};

type SignInFields = {
  email: string;
  password: string;
};

type SignUpFields = SignInFields & {
  name: string;
};

const SESSION_KEY = "scend-prototype:session";
const NAMES_KEY = "scend-prototype:names";
const AUTH_DELAY_MS = 300;
const NO_ERROR: AuthResult = { error: null };

const listeners = new Set<() => void>();
let session = readSession();

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);

    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function readSession() {
  return readJson<Session>(SESSION_KEY);
}

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

function writeSession(next: Session | null) {
  if (next) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(next));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }

  session = next;
  notify();
}

window.addEventListener("storage", (event) => {
  if (event.key === SESSION_KEY) {
    session = readSession();
    notify();
  }
});

function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return session;
}

function wait() {
  return new Promise((resolve) => setTimeout(resolve, AUTH_DELAY_MS));
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function readNames() {
  return readJson<Record<string, string>>(NAMES_KEY) ?? {};
}

function startSession(email: string, name: string) {
  writeSession({ user: { id: `user-${normalizeEmail(email)}`, name } });
}

async function refetch() {
  session = readSession();
  notify();
}

export const authClient = {
  useSession() {
    const data = useSyncExternalStore(subscribe, getSnapshot);

    return { data, isPending: false as const, error: null, refetch };
  },
  signIn: {
    async email({ email }: SignInFields): Promise<AuthResult> {
      await wait();

      const fallbackName = email.split("@")[0] ?? email;

      startSession(email, readNames()[normalizeEmail(email)] ?? fallbackName);

      return NO_ERROR;
    },
  },
  signUp: {
    async email({ name, email }: SignUpFields): Promise<AuthResult> {
      await wait();
      localStorage.setItem(
        NAMES_KEY,
        JSON.stringify({ ...readNames(), [normalizeEmail(email)]: name }),
      );
      startSession(email, name);

      return NO_ERROR;
    },
  },
  async signOut(): Promise<AuthResult> {
    await wait();
    writeSession(null);

    return NO_ERROR;
  },
};
