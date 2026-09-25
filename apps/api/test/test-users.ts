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

type SignUpResponse = {
  user: Pick<SessionUser, "id">;
};

export async function signUpTestUser(app: NestExpressApplication): Promise<TestUser> {
  const agent = request.agent(app.getHttpServer());

  const response = await agent
    .post("/api/auth/sign-up/email")
    .set("Origin", app.get(AuthService).config.webOrigin)
    .send({
      name: "Test user",
      email: `test-${randomUUID()}@example.com`,
      password: TEST_PASSWORD,
    })
    .expect(200);

  const body = response.body as SignUpResponse;

  return { id: body.user.id, agent };
}
