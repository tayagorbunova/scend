import type { NestExpressApplication } from "@nestjs/platform-express";
import { sessionSchema } from "@scend/contracts";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createSignUpBody } from "./auth-requests.ts";
import { createTestApp } from "../support/create-test-app.ts";
import { WEB_ORIGIN } from "../support/test-environment.ts";

// Better Auth allows 3 sign-ups per 10 seconds from one IP, and every request here comes from 127.0.0.1.
describe("sign-up", () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it("starts a session for the new user", async () => {
    const agent = request.agent(app.getHttpServer());

    const signUp = await agent
      .post("/api/auth/sign-up/email")
      .set("Origin", WEB_ORIGIN)
      .send(createSignUpBody("Ada Lovelace"));

    expect(signUp.status).toBe(200);

    const sessionCheck = await agent.get("/api/auth/get-session");
    const session = sessionSchema.parse(sessionCheck.body);

    expect(session.user.name).toBe("Ada Lovelace");
  });

  it("lets only one of two simultaneous sign-ups with the same email through, without a server error", async () => {
    const body = createSignUpBody("Twin");

    const responses = await Promise.all(
      [1, 2].map(() =>
        request(app.getHttpServer())
          .post("/api/auth/sign-up/email")
          .set("Origin", WEB_ORIGIN)
          .send(body),
      ),
    );
    const statuses = responses.map((response) => response.status).toSorted((a, b) => a - b);

    expect(statuses).toEqual([200, 422]);
  });
});
