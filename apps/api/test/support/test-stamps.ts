import type { NestExpressApplication } from "@nestjs/platform-express";
import {
  addFragranceResultSchema,
  fragranceSearchResultListSchema,
  STAMP_EXPORT_SCALE,
  STAMP_HEIGHT,
  STAMP_STATUSES,
  STAMP_WIDTH,
  stampListSchema,
  uploadedPhotoSchema,
  uploadedStampPictureSchema,
  type CreateStampRequest,
  type Fragrance,
  type Stamp,
  type StampArtwork,
  type StampDesign,
} from "@scend/contracts";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { upsertSharedFragrances } from "../../src/catalog/helpers/upsert-shared-fragrances.ts";
import { DatabaseService } from "../../src/database/database.service.ts";
import { WEB_ORIGIN } from "./test-environment.ts";
import type { TestUser } from "./test-users.ts";

const PINK = { r: 224, g: 69, b: 139 };

export const PHOTO_PLACEMENT = { x: 210, y: 300, rotation: 0, scaleX: 1, scaleY: 1 };

export async function uploadStampPicture(user: TestUser) {
  const picture = await sharp({
    create: {
      width: STAMP_WIDTH * STAMP_EXPORT_SCALE,
      height: STAMP_HEIGHT * STAMP_EXPORT_SCALE,
      channels: 4,
      background: { ...PINK, alpha: 1 },
    },
  })
    .png()
    .toBuffer();

  const response = await user.agent
    .post("/images/stamp-pictures")
    .set("Origin", WEB_ORIGIN)
    .attach("file", picture, "stamp.png")
    .expect(201);

  return uploadedStampPictureSchema.parse(response.body).id;
}

export async function uploadPhoto(user: TestUser) {
  const photo = await sharp({ create: { width: 40, height: 60, channels: 3, background: PINK } })
    .jpeg()
    .toBuffer();

  const response = await user.agent
    .post("/images/photos")
    .set("Origin", WEB_ORIGIN)
    .field("removeBackground", "true")
    .attach("file", photo, "bottle.jpg")
    .expect(201);

  return uploadedPhotoSchema.parse(response.body).id;
}

export function searchFragrances(user: TestUser, query: string | undefined) {
  return user.agent.get("/stamps/fragrance-search").query({ query });
}

export async function findFragrances(user: TestUser, query: string) {
  const response = await searchFragrances(user, query).expect(200);

  return fragranceSearchResultListSchema.parse(response.body).items;
}

export async function addOwnFragrance(user: TestUser) {
  const response = await user.agent
    .post("/stamps/fragrances")
    .set("Origin", WEB_ORIGIN)
    .send({ brandName: "Home Studio", name: `Blend ${randomUUID()}`, concentration: "unknown" })
    .expect(201);

  return addFragranceResultSchema.parse(response.body).fragrance;
}

export async function findSharedFragrance(app: NestExpressApplication, user: TestUser) {
  await upsertSharedFragrances(app.get(DatabaseService).db, [
    { brand: "Jo Malone London", name: "Lime Basil & Mandarin", concentration: "eau_de_cologne" },
  ]);

  const [result] = await findFragrances(user, "lime basil mandarin");

  if (!result) {
    throw new Error("The shared test fragrance wasn't found");
  }

  return result.fragrance;
}

type PhotoPlacement = StampDesign["photoPlacements"][number];

export function createDesign(photoPlacements: Omit<PhotoPlacement, "zIndex">[] = []): StampDesign {
  return {
    backgroundColor: "#e0458b",
    noise: 0,
    edge: { kind: "perforated", size: 10 },
    frame: null,
    photoPlacements: photoPlacements.map((placement, zIndex) => ({ ...placement, zIndex })),
    texts: [],
  };
}

export async function createArtwork(user: TestUser, { photos = 0 } = {}): Promise<StampArtwork> {
  const pictureImageId = await uploadStampPicture(user);
  const photoImageIds = await Promise.all(Array.from({ length: photos }, () => uploadPhoto(user)));

  return {
    design: createDesign(photoImageIds.map(() => PHOTO_PLACEMENT)),
    pictureImageId,
    photoImageIds,
  };
}

export async function createStampRequest(
  user: TestUser,
  fragrance: Pick<Fragrance, "id">,
  { photos = 0 } = {},
): Promise<CreateStampRequest> {
  return {
    fragranceId: fragrance.id,
    status: "saved",
    artwork: await createArtwork(user, { photos }),
  };
}

export function toExistingStamp(stamp: Stamp) {
  return {
    id: stamp.id,
    status: stamp.status,
    thumbnailUrl: stamp.thumbnailUrl,
    design: {
      backgroundColor: stamp.design.backgroundColor,
      edge: stamp.design.edge,
      frame: stamp.design.frame,
      texts: stamp.design.texts,
    },
  };
}

export function postStamp(user: TestUser, body: object) {
  return user.agent.post("/stamps").set("Origin", WEB_ORIGIN).send(body);
}

export function patchStamp(user: TestUser, id: string, body: object) {
  return user.agent.patch(`/stamps/${id}`).set("Origin", WEB_ORIGIN).send(body);
}

export function moveStamp(user: TestUser, id: string, body: object) {
  return user.agent.put(`/stamps/${id}/position`).set("Origin", WEB_ORIGIN).send(body);
}

export function deleteStamp(user: TestUser, id: string) {
  return user.agent.delete(`/stamps/${id}`).set("Origin", WEB_ORIGIN);
}

export async function listAllStamps(user: TestUser) {
  const lists = await Promise.all(
    STAMP_STATUSES.map(async (status) => {
      const response = await user.agent.get(`/stamps?status=${status}`).expect(200);

      return stampListSchema.parse(response.body).items;
    }),
  );

  return lists.flat();
}
