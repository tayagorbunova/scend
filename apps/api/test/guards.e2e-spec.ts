import type { NestExpressApplication } from "@nestjs/platform-express";
import { apiErrorSchema } from "@scend/contracts";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestApp } from "./support/create-test-app.ts";

const ENDPOINTS = [{ method: "get", path: "/perfumes?query=chanel" }] as const;

describe("guards on every endpoint", () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it.each(ENDPOINTS)(
    "$method $path needs a session and is never cached",
    async ({ method, path }) => {
      const response = await request(app.getHttpServer())[method](path);

      expect(response.status).toBe(401);
      expect(apiErrorSchema.parse(response.body).code).toBe("UNAUTHORIZED");
      expect(response.headers["cache-control"]).toBe("private, no-store");
    },
  );
});
