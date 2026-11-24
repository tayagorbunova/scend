import type { NestExpressApplication } from "@nestjs/platform-express";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestApp } from "./support/create-test-app.ts";

describe("health checks", () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it("answers /health without a session, so the host can probe it", async () => {
    const response = await request(app.getHttpServer()).get("/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
  });

  it("answers /ready without a session once the database responds", async () => {
    const response = await request(app.getHttpServer()).get("/ready");

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ status: "ok", info: { database: { status: "up" } } });
    expect(response.headers["cache-control"]).toContain("no-store");
  });
});
