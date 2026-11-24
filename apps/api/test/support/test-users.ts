import { randomUUID } from "node:crypto";
import type { NestExpressApplication } from "@nestjs/platform-express";
import request from "supertest";
import { AUTH, type Auth } from "../../src/auth/create-auth.ts";

export const TEST_PASSWORD = "test-password-123";

export async function signUpTestUser(app: NestExpressApplication) {
  const result = await app.get<Auth>(AUTH).api.signUpEmail({
    body: { name: "Test user", email: `${randomUUID()}@example.com`, password: TEST_PASSWORD },
    returnHeaders: true,
  });
  const sessionCookies = result.headers.getSetCookie().map((cookie) => cookie.split(";")[0]);

  const agent = request.agent(app.getHttpServer());
  agent.set("Cookie", sessionCookies.join("; "));

  return { id: result.response.user.id, agent };
}

export type TestUser = Awaited<ReturnType<typeof signUpTestUser>>;
