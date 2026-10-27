import type { NestExpressApplication } from "@nestjs/platform-express";
import {
  fragranceListSchema,
  STAMP_EXPORT_SCALE,
  STAMP_HEIGHT,
  STAMP_WIDTH,
  uploadedPhotoSchema,
  uploadedStampPictureSchema,
  type CreateStampRequest,
  type Fragrance,
  type StampArtwork,
  type StampDesign,
} from "@scend/contracts";
import sharp from "sharp";
import { upsertSharedFragrances } from "../../src/catalog/index.ts";
import { DatabaseService } from "../../src/database/index.ts";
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
    .attach("file", photo, "bottle.jpg")
    .expect(201);

  return uploadedPhotoSchema.parse(response.body).id;
}

export async function findSharedFragrance(app: NestExpressApplication, user: TestUser) {
  await upsertSharedFragrances(app.get(DatabaseService).db, [
    { brand: "Jo Malone London", name: "Lime Basil & Mandarin", concentration: "eau_de_cologne" },
  ]);

  const response = await user.agent.get("/fragrances").query({ query: "lime basil mandarin" });
  const [fragrance] = fragranceListSchema.parse(response.body).items;

  if (!fragrance) {
    throw new Error("The shared test fragrance wasn't found");
  }

  return fragrance;
}

export function createDesign(photoPlacement: StampDesign["photoPlacement"] = null): StampDesign {
  return { backgroundColor: "#e0458b", noise: 0, photoPlacement, texts: [] };
}

export async function createArtwork(
  user: TestUser,
  { withPhoto = false } = {},
): Promise<StampArtwork> {
  const pictureImageId = await uploadStampPicture(user);

  if (!withPhoto) {
    return { design: createDesign(), pictureImageId, photoImageId: null };
  }

  return {
    design: createDesign(PHOTO_PLACEMENT),
    pictureImageId,
    photoImageId: await uploadPhoto(user),
  };
}

export async function createStampRequest(
  user: TestUser,
  fragrance: Pick<Fragrance, "id">,
  { withPhoto = false } = {},
): Promise<CreateStampRequest> {
  return {
    fragranceId: fragrance.id,
    status: "saved",
    artwork: await createArtwork(user, { withPhoto }),
  };
}

export function postStamp(user: TestUser, body: object) {
  return user.agent.post("/stamps").set("Origin", WEB_ORIGIN).send(body);
}

export function patchStamp(user: TestUser, id: string, body: object) {
  return user.agent.patch(`/stamps/${id}`).set("Origin", WEB_ORIGIN).send(body);
}

export function deleteStamp(user: TestUser, id: string) {
  return user.agent.delete(`/stamps/${id}`).set("Origin", WEB_ORIGIN);
}
