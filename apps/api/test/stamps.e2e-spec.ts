import { randomUUID } from "node:crypto";
import type { NestExpressApplication } from "@nestjs/platform-express";
import type { Fragrance, Stamp, StampDesign, StampStatus } from "@scend/contracts";
import { eq } from "drizzle-orm";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { AuthService } from "../src/auth/auth.service.ts";
import { DatabaseService } from "../src/db/database.service.ts";
import { images, stamps } from "../src/db/schema/index.ts";
import { createTestApp } from "./create-test-app.ts";
import { FakeStorage } from "./fake-storage.ts";
import { createPrivateFragrance, ensureSharedFragrance } from "./test-fragrances.ts";
import { signUpTestUser, type TestUser } from "./test-users.ts";

type ImageRow = typeof images.$inferSelect;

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

function withPhoto(photo: ImageRow): StampDesign {
  return {
    ...DESIGN,
    image: { imageId: photo.id, x: 210, y: 300, rotation: 0, scaleX: 1, scaleY: 1 },
  };
}

describe("stamps", () => {
  let app: NestExpressApplication;
  let storage: FakeStorage;
  let webOrigin: string;
  let owner: TestUser;
  let otherUser: TestUser;
  let sharedFragrance: Fragrance;
  let ownerDraft: Stamp;
  let otherUsersStamp: Stamp;

  async function insertImage(user: TestUser, kind: ImageRow["kind"]): Promise<ImageRow> {
    const id = randomUUID();
    let thumbnailStorageKey: string | null = null;

    if (kind === "stamp_picture") {
      thumbnailStorageKey = `users/${user.id}/${id}-thumbnail.webp`;
    }

    const [row] = await app
      .get(DatabaseService)
      .db.insert(images)
      .values({
        id,
        userId: user.id,
        kind,
        storageKey: `users/${user.id}/${id}.webp`,
        thumbnailStorageKey,
        width: 840,
        height: 1200,
      })
      .returning();

    return row;
  }

  function createPicture(user: TestUser) {
    return insertImage(user, "stamp_picture");
  }

  function createPhoto(user: TestUser) {
    return insertImage(user, "photo");
  }

  async function findImage(id: ImageRow["id"]) {
    const [row] = await app.get(DatabaseService).db.select().from(images).where(eq(images.id, id));

    return row;
  }

  function getPictureKeys(picture: ImageRow) {
    if (!picture.thumbnailStorageKey) {
      throw new Error("A stamp picture needs a thumbnail");
    }

    return [picture.storageKey, picture.thumbnailStorageKey];
  }

  async function getPictureLinks(picture: ImageRow) {
    const [pictureKey, thumbnailKey] = getPictureKeys(picture);

    return {
      pictureUrl: await storage.createSignedReadUrl(pictureKey),
      thumbnailUrl: await storage.createSignedReadUrl(thumbnailKey),
    };
  }

  async function insertStamp(user: TestUser, status: StampStatus, updatedAt: Date): Promise<Stamp> {
    const picture = await createPicture(user);

    const [row] = await app
      .get(DatabaseService)
      .db.insert(stamps)
      .values({
        userId: user.id,
        fragranceId: sharedFragrance.id,
        status,
        design: DESIGN,
        pictureImageId: picture.id,
        updatedAt,
      })
      .returning();

    return {
      id: row.id,
      status: row.status,
      design: row.design,
      fragrance: {
        id: sharedFragrance.id,
        name: sharedFragrance.name,
        brand: sharedFragrance.brand,
      },
      ...(await getPictureLinks(picture)),
      photoUrl: null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  function postStamp(user: TestUser, body: object) {
    return user.agent
      .post("/stamps")
      .set("Origin", webOrigin)
      .send({ fragranceId: sharedFragrance.id, ...body });
  }

  beforeAll(async () => {
    storage = new FakeStorage();
    app = await createTestApp(storage);
    webOrigin = app.get(AuthService).config.webOrigin;

    owner = await signUpTestUser(app);
    otherUser = await signUpTestUser(app);

    sharedFragrance = await ensureSharedFragrance(app, {
      brandName: "Jo Malone London",
      name: "Lime Basil & Mandarin",
      concentration: "eau_de_cologne",
    });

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

    it("rejects a stamp without a picture", async () => {
      const response = await postStamp(owner, { status: "draft", design: DESIGN }).expect(400);

      const body = response.body as { message: string[] };

      expect(body.message).toContainEqual(expect.stringContaining("pictureImageId"));
    });

    it("rejects texts that share an id", async () => {
      const picture = await createPicture(owner);
      const texts = [DESIGN.texts[0], { ...DESIGN.texts[0], text: "Lime Basil & Mandarin" }];

      const response = await postStamp(owner, {
        status: "draft",
        design: { ...DESIGN, texts },
        pictureImageId: picture.id,
      }).expect(400);

      expect(response.body).toMatchObject({
        message: ["design.texts: Text ids must be unique"],
      });
    });

    it("stores hex colors in lower case", async () => {
      const picture = await createPicture(owner);

      const response = await postStamp(owner, {
        status: "draft",
        design: {
          ...DESIGN,
          backgroundColor: "#E0458B",
          texts: [{ ...DESIGN.texts[0], fill: "#FFFFFF" }],
        },
        pictureImageId: picture.id,
      }).expect(201);

      expect((response.body as Stamp).design).toEqual(DESIGN);
    });

    it("drops unknown fields", async () => {
      const picture = await createPicture(owner);

      const response = await postStamp(owner, {
        status: "draft",
        design: { ...DESIGN, font: "Comic Sans", texts: [{ ...DESIGN.texts[0], bold: true }] },
        pictureImageId: picture.id,
        userId: otherUser.id,
      }).expect(201);
      const created = response.body as Stamp;

      const stored = await owner.agent.get(`/stamps/${created.id}`).expect(200);

      expect((stored.body as Stamp).design).toEqual(DESIGN);
    });

    it("returns links to the picture, its thumbnail, and the photo", async () => {
      const picture = await createPicture(owner);
      const photo = await createPhoto(owner);

      const response = await postStamp(owner, {
        status: "saved",
        design: withPhoto(photo),
        pictureImageId: picture.id,
      }).expect(201);

      expect(response.body).toMatchObject({
        ...(await getPictureLinks(picture)),
        photoUrl: await storage.createSignedReadUrl(photo.storageKey),
      });
    });

    it("returns no photo link for a stamp without a photo", async () => {
      const picture = await createPicture(owner);

      const response = await postStamp(owner, {
        status: "draft",
        design: DESIGN,
        pictureImageId: picture.id,
      }).expect(201);

      expect((response.body as Stamp).photoUrl).toBeNull();
    });

    it("rejects someone else's photo or picture", async () => {
      const othersPhoto = await createPhoto(otherUser);
      const othersPicture = await createPicture(otherUser);

      await postStamp(owner, {
        status: "draft",
        design: withPhoto(othersPhoto),
        pictureImageId: (await createPicture(owner)).id,
      }).expect(409);

      await postStamp(owner, {
        status: "draft",
        design: DESIGN,
        pictureImageId: othersPicture.id,
      }).expect(400);
    });

    it("rejects images of the wrong kind", async () => {
      const photo = await createPhoto(owner);
      const picture = await createPicture(owner);

      await postStamp(owner, {
        status: "draft",
        design: DESIGN,
        pictureImageId: photo.id,
      }).expect(400);

      await postStamp(owner, {
        status: "draft",
        design: withPhoto(picture),
        pictureImageId: (await createPicture(owner)).id,
      }).expect(400);
    });

    it("rejects a picture that another stamp already uses", async () => {
      const picture = await createPicture(owner);

      await postStamp(owner, {
        status: "draft",
        design: DESIGN,
        pictureImageId: picture.id,
      }).expect(201);

      await postStamp(owner, {
        status: "draft",
        design: DESIGN,
        pictureImageId: picture.id,
      }).expect(400);
    });

    it("rejects a stamp without a perfume", async () => {
      const response = await postStamp(owner, {
        status: "draft",
        design: DESIGN,
        pictureImageId: (await createPicture(owner)).id,
        fragranceId: undefined,
      }).expect(400);

      const body = response.body as { message: string[] };

      expect(body.message).toContainEqual(expect.stringContaining("fragranceId"));
    });

    it("links a shared perfume or one of your own", async () => {
      const ownFragrance = await createPrivateFragrance(app, owner, {
        brandName: "Stamp Test House",
        name: "Own Scent",
        concentration: "unknown",
      });

      for (const fragrance of [sharedFragrance, ownFragrance]) {
        const response = await postStamp(owner, {
          status: "draft",
          design: DESIGN,
          pictureImageId: (await createPicture(owner)).id,
          fragranceId: fragrance.id,
        }).expect(201);

        expect((response.body as Stamp).fragrance).toEqual({
          id: fragrance.id,
          name: fragrance.name,
          brand: fragrance.brand,
        });
      }
    });

    it("answers someone else's private perfume like a missing one", async () => {
      const othersFragrance = await createPrivateFragrance(app, otherUser, {
        brandName: "Stamp Test House",
        name: "Their Scent",
        concentration: "unknown",
      });

      const othersResponse = await postStamp(owner, {
        status: "draft",
        design: DESIGN,
        pictureImageId: (await createPicture(owner)).id,
        fragranceId: othersFragrance.id,
      }).expect(400);

      const missingResponse = await postStamp(owner, {
        status: "draft",
        design: DESIGN,
        pictureImageId: (await createPicture(owner)).id,
        fragranceId: randomUUID(),
      }).expect(400);

      expect(othersResponse.body).toEqual(missingResponse.body);
    });
  });

  describe("PATCH and DELETE /stamps/:id", () => {
    it("creates a draft, saves it, moves it back to drafts, and deletes it", async () => {
      const changedDesign: StampDesign = { ...DESIGN, backgroundColor: "#1f6feb" };
      const firstPicture = await createPicture(owner);
      const secondPicture = await createPicture(owner);

      const created = await postStamp(owner, {
        status: "draft",
        design: DESIGN,
        pictureImageId: firstPicture.id,
      }).expect(201);
      const stamp = created.body as Stamp;

      expect(stamp).toMatchObject({ status: "draft", design: DESIGN });

      const saved = await owner.agent
        .patch(`/stamps/${stamp.id}`)
        .set("Origin", webOrigin)
        .send({ status: "saved", design: changedDesign, pictureImageId: secondPicture.id })
        .expect(200);

      expect(saved.body).toMatchObject({
        id: stamp.id,
        status: "saved",
        design: changedDesign,
        ...(await getPictureLinks(secondPicture)),
      });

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

    it("requires a new picture with a new design", async () => {
      const picture = await createPicture(owner);
      const created = await postStamp(owner, {
        status: "draft",
        design: DESIGN,
        pictureImageId: picture.id,
      }).expect(201);
      const stamp = created.body as Stamp;
      const changedDesign: StampDesign = { ...DESIGN, backgroundColor: "#1f6feb" };

      await owner.agent
        .patch(`/stamps/${stamp.id}`)
        .set("Origin", webOrigin)
        .send({ design: changedDesign })
        .expect(400);

      await owner.agent
        .patch(`/stamps/${stamp.id}`)
        .set("Origin", webOrigin)
        .send({ design: changedDesign, pictureImageId: picture.id })
        .expect(400);
    });

    it("answers 409 when a save sends back a photo that an earlier save removed", async () => {
      const photo = await createPhoto(owner);

      const created = await postStamp(owner, {
        status: "draft",
        design: withPhoto(photo),
        pictureImageId: (await createPicture(owner)).id,
      }).expect(201);
      const stamp = created.body as Stamp;

      await owner.agent
        .patch(`/stamps/${stamp.id}`)
        .set("Origin", webOrigin)
        .send({ design: DESIGN, pictureImageId: (await createPicture(owner)).id })
        .expect(200);

      const response = await owner.agent
        .patch(`/stamps/${stamp.id}`)
        .set("Origin", webOrigin)
        .send({ design: withPhoto(photo), pictureImageId: (await createPicture(owner)).id })
        .expect(409);

      expect(response.body).toMatchObject({ message: "This photo is no longer available" });
    });

    it("deletes the files of a replaced picture and photo", async () => {
      const firstPicture = await createPicture(owner);
      const secondPicture = await createPicture(owner);
      const firstPhoto = await createPhoto(owner);
      const secondPhoto = await createPhoto(owner);

      const created = await postStamp(owner, {
        status: "draft",
        design: withPhoto(firstPhoto),
        pictureImageId: firstPicture.id,
      }).expect(201);
      const stamp = created.body as Stamp;

      await owner.agent
        .patch(`/stamps/${stamp.id}`)
        .set("Origin", webOrigin)
        .send({ design: withPhoto(secondPhoto), pictureImageId: secondPicture.id })
        .expect(200);

      for (const key of [...getPictureKeys(firstPicture), firstPhoto.storageKey]) {
        expect(storage.deletedKeys).toContain(key);
      }

      for (const key of [...getPictureKeys(secondPicture), secondPhoto.storageKey]) {
        expect(storage.deletedKeys).not.toContain(key);
      }

      expect(await findImage(firstPicture.id)).toBeUndefined();
      expect(await findImage(firstPhoto.id)).toBeUndefined();
    });

    it("rejects a photo that another stamp already uses", async () => {
      const photo = await createPhoto(owner);

      await postStamp(owner, {
        status: "draft",
        design: withPhoto(photo),
        pictureImageId: (await createPicture(owner)).id,
      }).expect(201);

      const created = await postStamp(owner, {
        status: "draft",
        design: DESIGN,
        pictureImageId: (await createPicture(owner)).id,
      }).expect(201);
      const otherStamp = created.body as Stamp;

      await postStamp(owner, {
        status: "draft",
        design: withPhoto(photo),
        pictureImageId: (await createPicture(owner)).id,
      }).expect(400);

      await owner.agent
        .patch(`/stamps/${otherStamp.id}`)
        .set("Origin", webOrigin)
        .send({ design: withPhoto(photo), pictureImageId: (await createPicture(owner)).id })
        .expect(400);
    });

    it("keeps a stamp's own photo when its design changes", async () => {
      const firstPicture = await createPicture(owner);
      const photo = await createPhoto(owner);
      const changedDesign: StampDesign = { ...withPhoto(photo), backgroundColor: "#1f6feb" };

      const created = await postStamp(owner, {
        status: "draft",
        design: withPhoto(photo),
        pictureImageId: firstPicture.id,
      }).expect(201);
      const stamp = created.body as Stamp;

      const updated = await owner.agent
        .patch(`/stamps/${stamp.id}`)
        .set("Origin", webOrigin)
        .send({ design: changedDesign, pictureImageId: (await createPicture(owner)).id })
        .expect(200);

      expect(updated.body).toMatchObject({
        design: changedDesign,
        photoUrl: await storage.createSignedReadUrl(photo.storageKey),
      });
      expect(storage.deletedKeys).not.toContain(photo.storageKey);
      expect(await findImage(photo.id)).toBeDefined();
      expect(await findImage(firstPicture.id)).toBeUndefined();
    });

    it("deletes a stamp's picture and photo files with the stamp", async () => {
      const picture = await createPicture(owner);
      const photo = await createPhoto(owner);

      const created = await postStamp(owner, {
        status: "saved",
        design: withPhoto(photo),
        pictureImageId: picture.id,
      }).expect(201);
      const stamp = created.body as Stamp;

      await owner.agent.delete(`/stamps/${stamp.id}`).set("Origin", webOrigin).expect(204);

      for (const key of [...getPictureKeys(picture), photo.storageKey]) {
        expect(storage.deletedKeys).toContain(key);
      }

      expect(await findImage(picture.id)).toBeUndefined();
      expect(await findImage(photo.id)).toBeUndefined();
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
