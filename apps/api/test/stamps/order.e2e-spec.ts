import type { NestExpressApplication } from "@nestjs/platform-express";
import { apiErrorSchema, stampListSchema, stampSchema, type Stamp } from "@scend/contracts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestApp } from "../support/create-test-app.ts";
import {
  addOwnFragrance,
  createArtwork,
  createStampRequest,
  moveStamp,
  patchStamp,
  postStamp,
} from "../support/test-stamps.ts";
import { signUpTestUser, type TestUser } from "../support/test-users.ts";

const SIMULTANEOUS_MOVES = 10;

describe("ordering the collection", () => {
  let app: NestExpressApplication;

  async function createStamp(user: TestUser, status: Stamp["status"] = "saved") {
    const request = await createStampRequest(user, await addOwnFragrance(user));
    const response = await postStamp(user, { ...request, status }).expect(201);

    return stampSchema.parse(response.body);
  }

  async function listCollection(user: TestUser) {
    const response = await user.agent.get("/stamps?status=saved").expect(200);

    return stampListSchema.parse(response.body).items.map((stamp) => stamp.id);
  }

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it("puts a newly saved stamp first in the collection", async () => {
    const user = await signUpTestUser(app);
    const first = await createStamp(user);
    const second = await createStamp(user);
    await moveStamp(user, second.id, { afterId: first.id }).expect(204);

    const created = await createStamp(user);
    const draft = await createStamp(user, "draft");
    await patchStamp(user, draft.id, { status: "saved" }).expect(200);

    expect(await listCollection(user)).toEqual([draft.id, created.id, first.id, second.id]);
  });

  it("keeps a stamp's place when it's edited", async () => {
    const user = await signUpTestUser(app);
    const older = await createStamp(user);
    const newer = await createStamp(user);

    await patchStamp(user, older.id, { artwork: await createArtwork(user) }).expect(200);

    expect(await listCollection(user)).toEqual([newer.id, older.id]);
  });

  it("moves a stamp right after the given stamp", async () => {
    const user = await signUpTestUser(app);
    const first = await createStamp(user);
    const second = await createStamp(user);
    const third = await createStamp(user);

    await moveStamp(user, third.id, { afterId: first.id }).expect(204);

    expect(await listCollection(user)).toEqual([second.id, first.id, third.id]);
  });

  it("moves a stamp to the front when no stamp is given", async () => {
    const user = await signUpTestUser(app);
    const first = await createStamp(user);
    const second = await createStamp(user);
    const third = await createStamp(user);

    await moveStamp(user, first.id, { afterId: null }).expect(204);

    expect(await listCollection(user)).toEqual([first.id, third.id, second.id]);
  });

  it("applies every move when several arrive at the same time", async () => {
    const user = await signUpTestUser(app);
    const [anchors, movers] = await Promise.all([
      Promise.all(Array.from({ length: SIMULTANEOUS_MOVES }, () => createStamp(user))),
      Promise.all(Array.from({ length: SIMULTANEOUS_MOVES }, () => createStamp(user))),
    ]);

    const responses = await Promise.all(
      movers.map((mover, index) => moveStamp(user, mover.id, { afterId: anchors[index]!.id })),
    );
    const order = await listCollection(user);

    expect(responses.map((response) => response.status)).toEqual(
      Array<number>(SIMULTANEOUS_MOVES).fill(204),
    );
    expect(movers.map((mover) => order.indexOf(mover.id))).toEqual(
      anchors.map((anchor) => order.indexOf(anchor.id) + 1),
    );
  });

  it("never fails a move because a stamp turns into a draft at the same time", async () => {
    const user = await signUpTestUser(app);
    const stamps = await Promise.all(
      Array.from({ length: SIMULTANEOUS_MOVES * 2 }, () => createStamp(user)),
    );

    const responses = await Promise.all(
      stamps.map((stamp, index) =>
        index % 2 === 0
          ? moveStamp(user, stamp.id, { afterId: null })
          : patchStamp(user, stamp.id, { status: "draft" }),
      ),
    );

    expect(responses.map((response) => response.status).filter((status) => status >= 500)).toEqual(
      [],
    );
  });

  it("returns 404 for another user's stamp", async () => {
    const user = await signUpTestUser(app);
    const otherUser = await signUpTestUser(app);
    const stamp = await createStamp(otherUser);

    const response = await moveStamp(user, stamp.id, { afterId: null }).expect(404);

    expect(apiErrorSchema.parse(response.body).code).toBe("STAMP_NOT_FOUND");
  });

  it("returns 404 for a draft, which has no place in the collection", async () => {
    const user = await signUpTestUser(app);
    const draft = await createStamp(user, "draft");

    const response = await moveStamp(user, draft.id, { afterId: null }).expect(404);

    expect(apiErrorSchema.parse(response.body).code).toBe("STAMP_NOT_FOUND");
  });

  it("returns 400 when the stamp to follow is another user's", async () => {
    const user = await signUpTestUser(app);
    const stamp = await createStamp(user);
    const otherStamp = await createStamp(await signUpTestUser(app));

    const response = await moveStamp(user, stamp.id, { afterId: otherStamp.id }).expect(400);

    expect(apiErrorSchema.parse(response.body).code).toBe("AFTER_STAMP_UNAVAILABLE");
  });

  it("returns 400 when the stamp to follow is a draft", async () => {
    const user = await signUpTestUser(app);
    const stamp = await createStamp(user);
    const draft = await createStamp(user, "draft");

    const response = await moveStamp(user, stamp.id, { afterId: draft.id }).expect(400);

    expect(apiErrorSchema.parse(response.body).code).toBe("AFTER_STAMP_UNAVAILABLE");
  });

  it("returns 400 when the stamp to follow is the moved stamp itself", async () => {
    const user = await signUpTestUser(app);
    const stamp = await createStamp(user);

    const response = await moveStamp(user, stamp.id, { afterId: stamp.id }).expect(400);

    expect(apiErrorSchema.parse(response.body).code).toBe("AFTER_STAMP_UNAVAILABLE");
  });

  it.each([
    { case: "an afterId that isn't a UUID", body: { afterId: "first" } },
    { case: "a missing afterId", body: {} },
  ])("answers 400 INVALID_REQUEST to $case", async ({ body }) => {
    const user = await signUpTestUser(app);
    const stamp = await createStamp(user);

    const response = await moveStamp(user, stamp.id, body).expect(400);

    expect(apiErrorSchema.parse(response.body).code).toBe("INVALID_REQUEST");
  });
});
