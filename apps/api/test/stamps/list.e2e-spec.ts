import type { NestExpressApplication } from "@nestjs/platform-express";
import { stampListSchema, stampSchema, type Fragrance } from "@scend/contracts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestApp } from "../support/create-test-app.ts";
import { createStampRequest, findSharedFragrance, postStamp } from "../support/test-stamps.ts";
import { signUpTestUser, type TestUser } from "../support/test-users.ts";

describe("listing stamps", () => {
  let app: NestExpressApplication;
  let sharedFragrance: Fragrance;

  async function createStamp(user: TestUser, status: "draft" | "saved") {
    const request = await createStampRequest(user, sharedFragrance);
    const response = await postStamp(user, { ...request, status }).expect(201);

    return stampSchema.parse(response.body);
  }

  beforeAll(async () => {
    app = await createTestApp();
    sharedFragrance = await findSharedFragrance(app, await signUpTestUser(app));
  });

  afterAll(async () => {
    await app.close();
  });

  it("lists only your stamps, drafts and saved, most recently updated first", async () => {
    const user = await signUpTestUser(app);
    const otherUser = await signUpTestUser(app);
    const older = await createStamp(user, "saved");
    await createStamp(otherUser, "saved");
    const newer = await createStamp(user, "draft");

    const response = await user.agent.get("/stamps").expect(200);

    expect(stampListSchema.parse(response.body).items).toEqual([newer, older]);
  });
});
