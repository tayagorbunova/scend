import { stampSchema, wearPageSchema, wearSchema } from "@scend/contracts";
import { createStampRequest, addOwnFragrance, postStamp } from "./test-stamps.ts";
import { WEB_ORIGIN } from "./test-environment.ts";
import type { TestUser } from "./test-users.ts";

export async function createStamp(user: TestUser, status: "saved" | "draft" = "saved") {
  const request = await createStampRequest(user, await addOwnFragrance(user));
  const response = await postStamp(user, { ...request, status }).expect(201);

  return stampSchema.parse(response.body);
}

export function daysFromToday(days: number) {
  const date = new Date();

  date.setUTCDate(date.getUTCDate() + days);

  return date.toISOString().slice(0, 10);
}

export function wearBody(stampIds: string[], overrides: object = {}) {
  return {
    wornOn: daysFromToday(0),
    stampIds,
    occasions: [],
    moods: [],
    weather: [],
    temperatures: [],
    timesOfDay: [],
    note: "",
    ...overrides,
  };
}

export function postWear(user: TestUser, body: object) {
  return user.agent.post("/wears").set("Origin", WEB_ORIGIN).send(body);
}

export async function createWear(user: TestUser, body: object) {
  const response = await postWear(user, body).expect(201);

  return wearSchema.parse(response.body);
}

export function putWear(user: TestUser, wearId: string, body: object) {
  return user.agent.put(`/wears/${wearId}`).set("Origin", WEB_ORIGIN).send(body);
}

export function deleteWear(user: TestUser, wearId: string) {
  return user.agent.delete(`/wears/${wearId}`).set("Origin", WEB_ORIGIN);
}

export function getWear(user: TestUser, wearId: string) {
  return user.agent.get(`/wears/${wearId}`);
}

type WearPageQuery = {
  cursor?: string;
  stampId?: string;
};

export function getWearPage(user: TestUser, query: WearPageQuery = {}) {
  return user.agent.get("/wears").query(query);
}

export async function listWearPage(user: TestUser, query: WearPageQuery = {}) {
  const response = await getWearPage(user, query).expect(200);

  return wearPageSchema.parse(response.body);
}

export async function listAllWears(user: TestUser) {
  const items = [];
  let cursor: string | undefined;

  do {
    const page = await listWearPage(user, { cursor });

    items.push(...page.items);
    cursor = page.nextCursor ?? undefined;
  } while (cursor);

  return items;
}
