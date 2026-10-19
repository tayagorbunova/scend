import type { NestExpressApplication } from "@nestjs/platform-express";
import { sessionSchema } from "@scend/contracts";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createBrowserHeaders, createSignUpBody } from "./auth-requests.ts";
import { createTestApp } from "../support/create-test-app.ts";
import { WEB_ORIGIN } from "../support/test-environment.ts";

const OTHER_SITE = "https://attacker.example";

describe("requests from another site", () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it("refuses a sign-in started by another site's page", async () => {
    const response = await request(app.getHttpServer())
      .post("/api/auth/sign-in/email")
      .set(createBrowserHeaders(OTHER_SITE, "cross-site"))
      .send({ email: "someone@example.com", password: "a-password-123" });

    expect(response.status).toBe(403);
  });

  it("refuses a signed-in user's request from another site and keeps them signed in", async () => {
    const agent = request.agent(app.getHttpServer());

    const signUp = await agent
      .post("/api/auth/sign-up/email")
      .set(createBrowserHeaders(WEB_ORIGIN, "same-site"))
      .send(createSignUpBody("Grace Hopper"));

    expect(signUp.status).toBe(200);

    const signOut = await agent
      .post("/api/auth/sign-out")
      .set(createBrowserHeaders(OTHER_SITE, "cross-site"));

    expect(signOut.status).toBe(403);

    const sessionCheck = await agent.get("/api/auth/get-session");

    expect(sessionSchema.parse(sessionCheck.body).user.name).toBe("Grace Hopper");
  });
});
