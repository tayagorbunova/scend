import type { NestExpressApplication } from "@nestjs/platform-express";
import { apiErrorSchema } from "@scend/contracts";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestApp } from "./support/create-test-app.ts";
import { WEB_ORIGIN } from "./support/test-environment.ts";
import { signUpTestUser, type TestUser } from "./support/test-users.ts";

const OTHER_SITE = "https://attacker.example";

const ENDPOINTS = [
  { method: "get", path: "/perfumes?query=chanel" },
  { method: "post", path: "/perfumes" },
  { method: "post", path: "/images/photos" },
  { method: "post", path: "/images/stamp-pictures" },
  { method: "get", path: "/stamps" },
  { method: "get", path: "/stamps/00000000-0000-4000-8000-000000000000" },
  { method: "post", path: "/stamps" },
  { method: "patch", path: "/stamps/00000000-0000-4000-8000-000000000000" },
  { method: "delete", path: "/stamps/00000000-0000-4000-8000-000000000000" },
] as const;

const WRITE_ENDPOINTS = ENDPOINTS.filter((endpoint) => endpoint.method !== "get");

describe("guards on every endpoint", () => {
  let app: NestExpressApplication;
  let user: TestUser;

  beforeAll(async () => {
    app = await createTestApp();
    user = await signUpTestUser(app);
  });

  afterAll(async () => {
    await app.close();
  });

  it.each(ENDPOINTS)(
    "$method $path needs a session and is never cached",
    async ({ method, path }) => {
      const response = await request(app.getHttpServer())[method](path).set("Origin", WEB_ORIGIN);

      expect(response.status).toBe(401);
      expect(apiErrorSchema.parse(response.body).code).toBe("UNAUTHORIZED");
      expect(response.headers["cache-control"]).toBe("private, no-store");
    },
  );

  it("lets only the web origin read responses, with credentials", async () => {
    const fromWeb = await request(app.getHttpServer()).get("/stamps").set("Origin", WEB_ORIGIN);
    const fromOtherSite = await request(app.getHttpServer())
      .get("/stamps")
      .set("Origin", OTHER_SITE);

    expect(fromWeb.headers["access-control-allow-origin"]).toBe(WEB_ORIGIN);
    expect(fromWeb.headers["access-control-allow-credentials"]).toBe("true");
    expect(fromOtherSite.headers["access-control-allow-origin"]).toBe(WEB_ORIGIN);
  });

  it.each(WRITE_ENDPOINTS)(
    "$method $path refuses another site, even with a session",
    async ({ method, path }) => {
      const response = await user.agent[method](path).set("Origin", OTHER_SITE);

      expect(response.status).toBe(403);
      expect(apiErrorSchema.parse(response.body).code).toBe("FORBIDDEN");
    },
  );

  it.each(WRITE_ENDPOINTS)(
    "$method $path refuses a write without an Origin header",
    async ({ method, path }) => {
      const response = await user.agent[method](path);

      expect(response.status).toBe(403);
      expect(apiErrorSchema.parse(response.body).code).toBe("FORBIDDEN");
    },
  );
});
