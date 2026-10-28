import type { NestExpressApplication } from "@nestjs/platform-express";
import { apiErrorSchema, NAME_MAX_LENGTH } from "@scend/contracts";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createSignUpBody } from "./auth-requests.ts";
import { createTestApp } from "../support/create-test-app.ts";
import { WEB_ORIGIN } from "../support/test-environment.ts";

const OVERSIZED_BODY_LENGTH = 200_000;

describe("auth request limits", () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it("answers 413 to an auth request whose body is over the size limit, without reading it", async () => {
    const response = await request(app.getHttpServer())
      .post("/api/auth/sign-up/email")
      .set("Origin", WEB_ORIGIN)
      .send(createSignUpBody("a".repeat(OVERSIZED_BODY_LENGTH)));

    expect(response.status).toBe(413);
    expect(apiErrorSchema.parse(response.body).code).toBe("TOO_LARGE");
  });

  it("answers 411 to an auth request body sent without a length, because its size can't be checked up front", async () => {
    const chunkedRequest = request(app.getHttpServer())
      .post("/api/auth/sign-up/email")
      .set("Origin", WEB_ORIGIN)
      .set("Content-Type", "application/json");

    chunkedRequest.write(JSON.stringify(createSignUpBody("Chunked")));

    const response = await chunkedRequest;

    expect(response.status).toBe(411);
    expect(apiErrorSchema.parse(response.body).code).toBe("LENGTH_REQUIRED");
  });

  it("refuses a sign-up name longer than the limit", async () => {
    const response = await request(app.getHttpServer())
      .post("/api/auth/sign-up/email")
      .set("Origin", WEB_ORIGIN)
      .send(createSignUpBody("a".repeat(NAME_MAX_LENGTH + 1)));

    expect(response.status).toBe(400);
    expect(apiErrorSchema.parse(response.body).code).toBe("INVALID_REQUEST");
  });

  it.each(["", "   "])("refuses a sign-up name that is blank after trimming (%j)", async (name) => {
    const response = await request(app.getHttpServer())
      .post("/api/auth/sign-up/email")
      .set("Origin", WEB_ORIGIN)
      .send(createSignUpBody(name));

    expect(response.status).toBe(400);
    expect(apiErrorSchema.parse(response.body).code).toBe("INVALID_REQUEST");
  });
});
