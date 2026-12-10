import { sessionSchema, type Session } from "@scend/contracts";

type StoredUser = Session["user"];

const SESSION_KEY = "scend-prototype:session";
const USERS_KEY = "scend-prototype:users";

const listeners = new Set<() => void>();
let session = readStoredSession();

function readJson(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);

    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function readStoredSession() {
  const parsed = sessionSchema.safeParse(readJson(SESSION_KEY));

  return parsed.success ? parsed.data : null;
}

function readUsers() {
  return (readJson(USERS_KEY) ?? {}) as Record<string, StoredUser>;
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

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

window.addEventListener("storage", (event) => {
  if (event.key === SESSION_KEY) {
    session = readStoredSession();
    notify();
  }
});

export function readSession() {
  return session;
}

export function subscribeToSession(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function startSession(email: string, name?: string) {
  const key = email.trim().toLowerCase();
  const users = readUsers();
  const user = {
    id: users[key]?.id ?? crypto.randomUUID(),
    name: name ?? users[key]?.name ?? key.split("@")[0] ?? key,
  };

  localStorage.setItem(USERS_KEY, JSON.stringify({ ...users, [key]: user }));
  writeSession({ user });
}

export function endSession() {
  writeSession(null);
}
