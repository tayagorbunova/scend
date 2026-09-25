import { randomUUID } from "node:crypto";
import type { NestExpressApplication } from "@nestjs/platform-express";
import type { Stamp, StampDesign, StampStatus } from "@scend/contracts";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AuthService } from "../src/auth/auth.service.ts";
import { DatabaseService } from "../src/db/database.service.ts";
import { stamps } from "../src/db/schema/index.ts";
import { createTestApp } from "./create-test-app.ts";
import { signUpTestUser, type TestUser } from "./test-users.ts";

const DESIGN: StampDesign = {
  backgroundColor: "#e0458b",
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
      fill: "#ffffff",
    },
  ],
};

describe("stamps", () => {
  let app: NestExpressApplication;
  let webOrigin: string;
  let owner: TestUser;
  let otherUser: TestUser;
  let ownerDraft: Stamp;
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
    webOrigin = app.get(AuthService).config.webOrigin;

    owner = await signUpTestUser(app);
    otherUser = await signUpTestUser(app);

    ownerDraft = await insertStamp(owner, "draft", new Date("2026-01-01"));
    otherUsersStamp = await insertStamp(otherUser, "saved", new Date("2026-01-03"));
  });

  afterAll(async () => {
    await app?.close();
  });

  describe("GET /stamps", () => {
    it("rejects signed-out requests", async () => {
      await request(app.getHttpServer()).get("/stamps").expect(401);
    });

    it("lists only your stamps, most recently updated first", async () => {
      const user = await signUpTestUser(app);
      const draft = await insertStamp(user, "draft", new Date("2026-01-01"));
      const savedStamp = await insertStamp(user, "saved", new Date("2026-01-02"));

      const response = await user.agent.get("/stamps").expect(200);

      expect(response.body).toEqual({ items: [savedStamp, draft] });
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

  describe("POST /stamps", () => {
    it("rejects requests from another website", async () => {
      await owner.agent
        .post("/stamps")
        .set("Origin", "https://attacker.example")
        .send({ status: "draft", design: DESIGN })
        .expect(403);
    });

    it("rejects requests without an origin", async () => {
      await owner.agent.post("/stamps").send({ status: "draft", design: DESIGN }).expect(403);
    });

    it("rejects an invalid design and names the field", async () => {
      const response = await owner.agent
        .post("/stamps")
        .set("Origin", webOrigin)
        .send({ status: "draft", design: { ...DESIGN, noise: 2 } })
        .expect(400);

      const body = response.body as { message: string[] };

      expect(body.message).toContainEqual(expect.stringContaining("design.noise"));
    });

    it("rejects an image path that resolves to another host", async () => {
      const image = {
        src: "/\t/evil.example/x.png",
        x: 0,
        y: 0,
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
      };

      const response = await owner.agent
        .post("/stamps")
        .set("Origin", webOrigin)
        .send({ status: "draft", design: { ...DESIGN, image } })
        .expect(400);

      expect(response.body).toMatchObject({
        message: ["design.image.src: Expected a path on the web app, like /editor/image.webp"],
      });
    });

    it("rejects texts that share an id", async () => {
      const texts = [DESIGN.texts[0], { ...DESIGN.texts[0], text: "Lime Basil & Mandarin" }];

      const response = await owner.agent
        .post("/stamps")
        .set("Origin", webOrigin)
        .send({ status: "draft", design: { ...DESIGN, texts } })
        .expect(400);

      expect(response.body).toMatchObject({
        message: ["design.texts: Text ids must be unique"],
      });
    });

    it("stores hex colors in lower case", async () => {
      const response = await owner.agent
        .post("/stamps")
        .set("Origin", webOrigin)
        .send({
          status: "draft",
          design: {
            ...DESIGN,
            backgroundColor: "#E0458B",
            texts: [{ ...DESIGN.texts[0], fill: "#FFFFFF" }],
          },
        })
        .expect(201);

      expect((response.body as Stamp).design).toEqual(DESIGN);
    });

    it("drops unknown fields", async () => {
      const response = await owner.agent
        .post("/stamps")
        .set("Origin", webOrigin)
        .send({
          status: "draft",
          design: { ...DESIGN, font: "Comic Sans", texts: [{ ...DESIGN.texts[0], bold: true }] },
          userId: otherUser.id,
        })
        .expect(201);
      const created = response.body as Stamp;

      const stored = await owner.agent.get(`/stamps/${created.id}`).expect(200);

      expect((stored.body as Stamp).design).toEqual(DESIGN);
    });
  });

  describe("PATCH and DELETE /stamps/:id", () => {
    it("creates a draft, saves it, moves it back to drafts, and deletes it", async () => {
      const changedDesign: StampDesign = { ...DESIGN, backgroundColor: "#1f6feb" };

      const created = await owner.agent
        .post("/stamps")
        .set("Origin", webOrigin)
        .send({ status: "draft", design: DESIGN })
        .expect(201);
      const stamp = created.body as Stamp;

      expect(stamp).toMatchObject({ status: "draft", design: DESIGN });

      const saved = await owner.agent
        .patch(`/stamps/${stamp.id}`)
        .set("Origin", webOrigin)
        .send({ status: "saved", design: changedDesign })
        .expect(200);

      expect(saved.body).toMatchObject({ id: stamp.id, status: "saved", design: changedDesign });

      const movedBack = await owner.agent
        .patch(`/stamps/${stamp.id}`)
        .set("Origin", webOrigin)
        .send({ status: "draft" })
        .expect(200);

      expect(movedBack.body).toMatchObject({ status: "draft", design: changedDesign });

      const deleted = await owner.agent
        .delete(`/stamps/${stamp.id}`)
        .set("Origin", webOrigin)
        .expect(204);

      expect(deleted.text).toBe("");

      await owner.agent.get(`/stamps/${stamp.id}`).expect(404);
    });

    it("rejects an empty update", async () => {
      await owner.agent
        .patch(`/stamps/${ownerDraft.id}`)
        .set("Origin", webOrigin)
        .send({})
        .expect(400);
    });

    it("can't change or delete someone else's stamp", async () => {
      await owner.agent
        .patch(`/stamps/${otherUsersStamp.id}`)
        .set("Origin", webOrigin)
        .send({ status: "draft" })
        .expect(404);
      await owner.agent
        .delete(`/stamps/${otherUsersStamp.id}`)
        .set("Origin", webOrigin)
        .expect(404);

      const response = await otherUser.agent.get(`/stamps/${otherUsersStamp.id}`).expect(200);

      expect(response.body).toEqual(otherUsersStamp);
    });
  });
});
