import { randomUUID } from "node:crypto";
import type { NestExpressApplication } from "@nestjs/platform-express";
import request from "supertest";
import { AuthService } from "../src/auth/auth.service.ts";
import type { SessionUser } from "../src/auth/auth.types.ts";

const TEST_PASSWORD = "test-password-123";

export type TestUser = {
  id: SessionUser["id"];
  agent: ReturnType<typeof request.agent>;
};

export async function signUpTestUser(app: NestExpressApplication): Promise<TestUser> {
  const result = await app.get(AuthService).auth.api.signUpEmail({
    body: {
      name: "Test user",
      email: `test-${randomUUID()}@example.com`,
      password: TEST_PASSWORD,
    },
    returnHeaders: true,
  });
  const sessionCookies = result.headers.getSetCookie().map((cookie) => cookie.split(";")[0]);

  const agent = request.agent(app.getHttpServer());
  agent.set("Cookie", sessionCookies.join("; "));

  return { id: result.response.user.id, agent };
}
