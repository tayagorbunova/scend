import type { NestExpressApplication } from "@nestjs/platform-express";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { CLIENT_IP_HEADER } from "../../src/auth/index.ts";
import { createTestApp } from "../support/create-test-app.ts";
import { WEB_ORIGIN } from "../support/test-environment.ts";

const SIGN_IN_ATTEMPTS = 10;
// More than Better Auth's default limit of 100 requests per 10 seconds for routes without their own rule.
const SESSION_CHECKS = 150;

describe("rate limits", () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it("limits sign-in attempts per connection, whatever client IP the request claims", async () => {
    const statuses: number[] = [];

    for (let attempt = 1; attempt <= SIGN_IN_ATTEMPTS; attempt += 1) {
      const claimedIp = `203.0.113.${attempt}`;

      const response = await request(app.getHttpServer())
        .post("/api/auth/sign-in/email")
        .set("Origin", WEB_ORIGIN)
        .set("X-Forwarded-For", claimedIp)
        .set(CLIENT_IP_HEADER, claimedIp)
        .send({ email: "someone@example.com", password: "a-wrong-password" });

      statuses.push(response.status);
    }

    expect(statuses).toContain(429);
  });

  it("never limits the session check, which the web server makes for every user from one IP", async () => {
    const statuses = new Set<number>();

    for (let check = 1; check <= SESSION_CHECKS; check += 1) {
      const response = await request(app.getHttpServer()).get("/api/auth/get-session");

      statuses.add(response.status);
    }

    expect(statuses).toEqual(new Set([200]));
  });
});
