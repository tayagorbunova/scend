import type { NestExpressApplication } from "@nestjs/platform-express";
import { apiErrorSchema, stampListSchema, stampSchema } from "@scend/contracts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestApp } from "../support/create-test-app.ts";
import { addOwnFragrance, createStampRequest, postStamp } from "../support/test-stamps.ts";
import { signUpTestUser, type TestUser } from "../support/test-users.ts";

describe("listing stamps", () => {
  let app: NestExpressApplication;

  async function createStamp(user: TestUser, status: "draft" | "saved") {
    const request = await createStampRequest(user, await addOwnFragrance(user));
    const response = await postStamp(user, { ...request, status }).expect(201);

    return stampSchema.parse(response.body);
  }

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it("lists only your saved stamps, most recently changed first", async () => {
    const user = await signUpTestUser(app);
    const otherUser = await signUpTestUser(app);
    const older = await createStamp(user, "saved");
    await createStamp(user, "draft");
    await createStamp(otherUser, "saved");
    const newer = await createStamp(user, "saved");

    const response = await user.agent.get("/stamps?status=saved").expect(200);

    expect(stampListSchema.parse(response.body)).toEqual({ items: [newer, older], total: 2 });
  });

  it("lists only your drafts, most recently changed first", async () => {
    const user = await signUpTestUser(app);
    const otherUser = await signUpTestUser(app);
    const older = await createStamp(user, "draft");
    await createStamp(user, "saved");
    await createStamp(otherUser, "draft");
    const newer = await createStamp(user, "draft");

    const response = await user.agent.get("/stamps?status=draft").expect(200);

    expect(stampListSchema.parse(response.body)).toEqual({ items: [newer, older], total: 2 });
  });

  it("returns the six most recently changed drafts and the total when limited to six", async () => {
    const user = await signUpTestUser(app);
    const drafts = [];

    for (let index = 0; index < 7; index += 1) {
      drafts.push(await createStamp(user, "draft"));
    }

    const response = await user.agent.get("/stamps?status=draft&limit=6").expect(200);

    expect(stampListSchema.parse(response.body)).toEqual({
      items: drafts.slice(1).reverse(),
      total: 7,
    });
  });

  it("answers 400 INVALID_REQUEST without a status", async () => {
    const user = await signUpTestUser(app);

    const response = await user.agent.get("/stamps").expect(400);

    expect(apiErrorSchema.parse(response.body).code).toBe("INVALID_REQUEST");
  });

  it.each(["0", "-1", "1.5", "six"])(
    "answers 400 INVALID_REQUEST for a limit of %s",
    async (limit) => {
      const user = await signUpTestUser(app);

      const response = await user.agent.get(`/stamps?status=draft&limit=${limit}`).expect(400);

      expect(apiErrorSchema.parse(response.body).code).toBe("INVALID_REQUEST");
    },
  );
});
