import { diaryEntryListSchema, diaryPhotoSchema, stampSchema } from "@scend/contracts";
import sharp from "sharp";
import { WEB_ORIGIN } from "./test-environment.ts";
import { addOwnFragrance, createStampRequest, postStamp } from "./test-stamps.ts";
import type { TestUser } from "./test-users.ts";

const SKY = { r: 143, g: 184, b: 217 };

export function createDiaryPhotoFile({ width = 300, height = 200 } = {}) {
  return sharp({ create: { width, height, channels: 3, background: SKY } })
    .jpeg()
    .toBuffer();
}

export function postDiaryPhoto(user: TestUser, file: Buffer) {
  return user.agent
    .post("/images/diary-photos")
    .set("Origin", WEB_ORIGIN)
    .attach("file", file, "trip.jpg");
}

export async function uploadDiaryPhoto(user: TestUser) {
  const response = await postDiaryPhoto(user, await createDiaryPhotoFile()).expect(201);

  return diaryPhotoSchema.parse(response.body);
}

export async function createSavedStamp(user: TestUser) {
  const request = await createStampRequest(user, await addOwnFragrance(user));
  const response = await postStamp(user, request).expect(201);

  return stampSchema.parse(response.body);
}

export function postDiaryEntry(user: TestUser, stampId: string, body: object) {
  return user.agent.post(`/stamps/${stampId}/diary-entries`).set("Origin", WEB_ORIGIN).send(body);
}

export function putDiaryEntry(user: TestUser, stampId: string, entryId: string, body: object) {
  return user.agent
    .put(`/stamps/${stampId}/diary-entries/${entryId}`)
    .set("Origin", WEB_ORIGIN)
    .send(body);
}

export function deleteDiaryEntry(user: TestUser, stampId: string, entryId: string) {
  return user.agent.delete(`/stamps/${stampId}/diary-entries/${entryId}`).set("Origin", WEB_ORIGIN);
}

export async function listDiaryEntries(user: TestUser, stampId: string) {
  const response = await user.agent.get(`/stamps/${stampId}/diary-entries`).expect(200);

  return diaryEntryListSchema.parse(response.body).items;
}
