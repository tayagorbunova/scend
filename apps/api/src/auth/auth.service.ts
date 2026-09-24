import { Injectable } from "@nestjs/common";
import { betterAuth, type BetterAuthOptions } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { DatabaseService } from "../db/database.service.js";
import { users } from "../db/user-schema.js";
import { sessions } from "../db/session-schema.js";
import { accounts } from "../db/account-schema.js";
import { verifications } from "../db/verification-schema.js";
import { getAuthConfig } from "./auth-config.js";

const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;
const SESSION_UPDATE_INTERVAL_SECONDS = 60 * 60 * 24;
const MIN_PASSWORD_LENGTH = 8;

@Injectable()
export class AuthService {
  readonly config = getAuthConfig();
  readonly auth: ReturnType<typeof betterAuth>;

  constructor(database: DatabaseService) {
    this.auth = betterAuth<BetterAuthOptions>({
      appName: "Scend",
      baseURL: this.config.baseURL,
      secret: this.config.secret,
      trustedOrigins: [this.config.webOrigin],
      database: drizzleAdapter(database.db, {
        provider: "pg",
        schema: { users, sessions, accounts, verifications },
        usePlural: true,
        transaction: true,
      }),
      emailAndPassword: {
        enabled: true,
        minPasswordLength: MIN_PASSWORD_LENGTH,
        requireEmailVerification: false,
      },
      account: {
        accountLinking: { enabled: false },
      },
      session: {
        expiresIn: SESSION_DURATION_SECONDS,
        updateAge: SESSION_UPDATE_INTERVAL_SECONDS,
        cookieCache: { enabled: false },
      },
      advanced: {
        database: { generateId: "uuid" },
        ipAddress: { ipAddressHeaders: ["x-scend-client-ip"] },
      },
      rateLimit: {
        enabled: true,
        customRules: {
          // Server-side session checks from the web app all arrive from the Next.js server's IP,
          // so a per-IP limit would throttle every user at once.
          "/get-session": false,
        },
      },
    });
  }
}
