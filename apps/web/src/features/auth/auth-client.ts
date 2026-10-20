import { createAuthClient } from "better-auth/react";
import { API_URL } from "@/lib/api/api-url";

export const authClient = createAuthClient({
  baseURL: API_URL,
});
