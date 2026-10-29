import { authClient } from "./auth-client";

export function useSessionUser() {
  return authClient.useSession().data?.user ?? null;
}
