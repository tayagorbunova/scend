import { createAuthClient } from "better-auth/react";

const apiURL = process.env.NEXT_PUBLIC_API_URL;

if (!apiURL) {
  throw new Error("NEXT_PUBLIC_API_URL is required. See apps/web/.env.example.");
}

export const authClient = createAuthClient({
  baseURL: apiURL,
  fetchOptions: { credentials: "include" },
  sessionOptions: {
    refetchOnWindowFocus: true,
  },
});

export type SessionUser = typeof authClient.$Infer.Session.user;
