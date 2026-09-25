import { randomUUID } from "node:crypto";
import type { NestExpressApplication } from "@nestjs/platform-express";
import type { Stamp, StampDesign, StampStatus } from "@scend/contracts";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { DatabaseService } from "../src/db/database.service.ts";
import { stamps } from "../src/db/schema/index.ts";
import { createTestApp } from "./create-test-app.ts";
import { signUpTestUser, type TestUser } from "./test-users.ts";

const DESIGN: StampDesign = {
  backgroundColor: "#E0458B",
  noise: 0.25,
  image: null,
  texts: [
    {
      id: "brand",
      text: "Jo Malone",
      x: 32,
      y: 32,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
      fontSize: 32,
      fill: "#FFFFFF",
    },
  ],
};

describe("stamps", () => {
  let app: NestExpressApplication;
  let owner: TestUser;
  let otherUser: TestUser;
  let ownerDraft: Stamp;
  let ownerSavedStamp: Stamp;
  let otherUsersStamp: Stamp;

  async function insertStamp(user: TestUser, status: StampStatus, updatedAt: Date): Promise<Stamp> {
    const [row] = await app
      .get(DatabaseService)
      .db.insert(stamps)
      .values({ userId: user.id, status, design: DESIGN, updatedAt })
      .returning();

    return {
      id: row.id,
      status: row.status,
      design: row.design,
      fragranceId: row.fragranceId,
      imageUrl: row.imageUrl,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  beforeAll(async () => {
    app = await createTestApp();

    owner = await signUpTestUser(app);
    otherUser = await signUpTestUser(app);

    ownerDraft = await insertStamp(owner, "draft", new Date("2026-01-01"));
    ownerSavedStamp = await insertStamp(owner, "saved", new Date("2026-01-02"));
    otherUsersStamp = await insertStamp(otherUser, "saved", new Date("2026-01-03"));
  });

  afterAll(async () => {
    await app.close();
  });

  describe("GET /stamps", () => {
    it("rejects signed-out requests", async () => {
      await request(app.getHttpServer()).get("/stamps").expect(401);
    });

    it("lists only your stamps, most recently updated first", async () => {
      const response = await owner.agent.get("/stamps").expect(200);

      expect(response.body).toEqual({ items: [ownerSavedStamp, ownerDraft] });
    });
  });

  describe("GET /stamps/:id", () => {
    it("returns your stamp", async () => {
      const response = await owner.agent.get(`/stamps/${ownerDraft.id}`).expect(200);

      expect(response.body).toEqual(ownerDraft);
    });

    it("hides someone else's stamp", async () => {
      await owner.agent.get(`/stamps/${otherUsersStamp.id}`).expect(404);
    });

    it("returns 404 for a missing stamp", async () => {
      await owner.agent.get(`/stamps/${randomUUID()}`).expect(404);
    });

    it("rejects an id that isn't a UUID", async () => {
      await owner.agent.get("/stamps/not-a-uuid").expect(400);
    });
  });
});
