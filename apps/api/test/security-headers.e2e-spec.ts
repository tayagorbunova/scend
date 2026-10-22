import type { NestExpressApplication } from "@nestjs/platform-express";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createBrowserHeaders } from "./auth/auth-requests.ts";
import { createTestApp } from "./support/create-test-app.ts";

const OTHER_SITE = "https://attacker.example";

const RESPONSES = [
  { name: "a refused request without a session", method: "get", path: "/stamps", headers: {} },
  {
    name: "a write refused by the CSRF check",
    method: "post",
    path: "/stamps",
    headers: createBrowserHeaders(OTHER_SITE, "cross-site"),
  },
  { name: "a Better Auth route", method: "get", path: "/api/auth/get-session", headers: {} },
  { name: "an unknown path", method: "get", path: "/does-not-exist", headers: {} },
] as const;

describe("security headers", () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it.each(RESPONSES)("are sent on $name", async ({ method, path, headers }) => {
    const response = await request(app.getHttpServer())[method](path).set(headers);

    expect(response.headers["content-security-policy"]).toContain("default-src 'self'");
    expect(response.headers["x-content-type-options"]).toBe("nosniff");
    expect(response.headers["x-frame-options"]).toBe("SAMEORIGIN");
    expect(response.headers["strict-transport-security"]).toContain("max-age=");
    expect(response.headers["x-powered-by"]).toBeUndefined();
  });
});
