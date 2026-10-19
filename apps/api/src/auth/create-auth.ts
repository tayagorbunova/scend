import { PASSWORD_LENGTH } from "@scend/contracts";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type { Config } from "../config/index.ts";
import { accounts, sessions, users, verifications } from "./auth.schema.ts";

const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;
const SESSION_UPDATE_INTERVAL_SECONDS = 60 * 60 * 24;

export const AUTH = Symbol("auth");

export const AUTH_BASE_PATH = "/api/auth";

export const CLIENT_IP_HEADER = "x-scend-client-ip";

export function createAuth(config: Config, db: NodePgDatabase) {
  return betterAuth({
    baseURL: config.auth.baseUrl,
    basePath: AUTH_BASE_PATH,
    secret: config.auth.secret,
    trustedOrigins: [config.webOrigin],
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: { users, sessions, accounts, verifications },
      usePlural: true,
      transaction: true,
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: PASSWORD_LENGTH.min,
      maxPasswordLength: PASSWORD_LENGTH.max,
    },
    session: {
      expiresIn: SESSION_DURATION_SECONDS,
      updateAge: SESSION_UPDATE_INTERVAL_SECONDS,
    },
    advanced: {
      // Better Auth turns the origin check off when NODE_ENV is "test" or TEST is set.
      disableOriginCheck: false,
      database: { generateId: "uuid" },
      ipAddress: { ipAddressHeaders: [CLIENT_IP_HEADER] },
    },
    rateLimit: {
      enabled: true,
      customRules: {
        "/get-session": false,
      },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
