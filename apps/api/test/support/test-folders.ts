import { folderSchema, folderSummaryListSchema } from "@scend/contracts";
import { WEB_ORIGIN } from "./test-environment.ts";
import type { TestUser } from "./test-users.ts";

export function folderBody(stampIds: string[], overrides: object = {}) {
  return { name: "Summer", color: "#ff3b30", stampIds, ...overrides };
}

export function postFolder(user: TestUser, body: object) {
  return user.agent.post("/folders").set("Origin", WEB_ORIGIN).send(body);
}

export async function createFolder(user: TestUser, body: object) {
  const response = await postFolder(user, body).expect(201);

  return folderSchema.parse(response.body);
}

export function putFolder(user: TestUser, folderId: string, body: object) {
  return user.agent.put(`/folders/${folderId}`).set("Origin", WEB_ORIGIN).send(body);
}

export function moveFolderStamp(user: TestUser, folderId: string, stampId: string, body: object) {
  return user.agent
    .put(`/folders/${folderId}/stamps/${stampId}/position`)
    .set("Origin", WEB_ORIGIN)
    .send(body);
}

export function deleteFolder(user: TestUser, folderId: string) {
  return user.agent.delete(`/folders/${folderId}`).set("Origin", WEB_ORIGIN);
}

export function getFolder(user: TestUser, folderId: string) {
  return user.agent.get(`/folders/${folderId}`);
}

export async function loadFolder(user: TestUser, folderId: string) {
  const response = await getFolder(user, folderId).expect(200);

  return folderSchema.parse(response.body);
}

export async function listFolders(user: TestUser) {
  const response = await user.agent.get("/folders").expect(200);

  return folderSummaryListSchema.parse(response.body).items;
}
