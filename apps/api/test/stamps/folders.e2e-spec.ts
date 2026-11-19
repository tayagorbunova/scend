import type { NestExpressApplication } from "@nestjs/platform-express";
import { apiErrorSchema, folderSchema, type Stamp } from "@scend/contracts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestApp } from "../support/create-test-app.ts";
import {
  createFolder,
  deleteFolder,
  folderBody,
  getFolder,
  listFolders,
  loadFolder,
  moveFolderStamp,
  postFolder,
  putFolder,
} from "../support/test-folders.ts";
import { deleteStamp, listAllStamps, moveStamp, patchStamp } from "../support/test-stamps.ts";
import { signUpTestUser } from "../support/test-users.ts";
import { createStamp } from "../support/test-wears.ts";

const SIMULTANEOUS_MOVES = 10;
const MISSING_ID = "00000000-0000-4000-8000-000000000000";

function ids(items: { id: string }[]) {
  return items.map((item) => item.id);
}

describe("folders", () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  describe("writing", () => {
    it("creates a folder with its name, colour and stamps", async () => {
      const user = await signUpTestUser(app);
      const [first, second] = [await createStamp(user), await createStamp(user)];

      const folder = await createFolder(
        user,
        folderBody([first.id, second.id], { name: "  Summer  ", color: "#FF3B30" }),
      );

      expect(folder.name).toBe("Summer");
      expect(folder.color).toBe("#ff3b30");
      expect(ids(folder.stamps).toSorted()).toEqual([first.id, second.id].toSorted());
      expect(await loadFolder(user, folder.id)).toEqual(folder);
    });

    it("lets two folders share a name", async () => {
      const user = await signUpTestUser(app);

      await createFolder(user, folderBody([]));
      await createFolder(user, folderBody([]));

      expect((await listFolders(user)).map((folder) => folder.name)).toEqual(["Summer", "Summer"]);
    });

    it("answers 400 INVALID_REQUEST for a name with only spaces", async () => {
      const user = await signUpTestUser(app);

      const response = await postFolder(user, folderBody([], { name: "   " })).expect(400);

      expect(apiErrorSchema.parse(response.body).code).toBe("INVALID_REQUEST");
    });

    it("refuses a draft or another user's stamp in a folder", async () => {
      const user = await signUpTestUser(app);
      const other = await signUpTestUser(app);
      const draft = await createStamp(user, "draft");
      const othersStamp = await createStamp(other);

      const folder = await createFolder(user, folderBody([]));

      for (const stampId of [draft.id, othersStamp.id]) {
        for (const response of [
          await postFolder(user, folderBody([stampId])).expect(400),
          await putFolder(user, folder.id, folderBody([stampId])).expect(400),
        ]) {
          expect(apiErrorSchema.parse(response.body).code).toBe("FOLDER_STAMP_UNAVAILABLE");
        }
      }

      expect(ids(await listFolders(user))).toEqual([folder.id]);
      expect(await loadFolder(user, folder.id)).toEqual(folder);
    });

    it("changes a folder's name, colour and stamps", async () => {
      const user = await signUpTestUser(app);
      const [first, second] = [await createStamp(user), await createStamp(user)];
      const folder = await createFolder(user, folderBody([first.id]));

      const response = await putFolder(
        user,
        folder.id,
        folderBody([second.id], { name: "Office", color: "#2f6fde" }),
      ).expect(200);
      const changed = folderSchema.parse(response.body);

      expect(changed).toMatchObject({ id: folder.id, name: "Office", color: "#2f6fde" });
      expect(ids(changed.stamps)).toEqual([second.id]);
      expect(await loadFolder(user, folder.id)).toEqual(changed);
    });

    it("keeps a stamp that's a draft in its folder when the folder is changed", async () => {
      const user = await signUpTestUser(app);
      const [kept, drafted] = [await createStamp(user), await createStamp(user)];
      const folder = await createFolder(user, folderBody([kept.id, drafted.id]));

      await patchStamp(user, drafted.id, { status: "draft" }).expect(200);
      await putFolder(user, folder.id, folderBody([kept.id], { name: "Renamed" })).expect(200);
      await patchStamp(user, drafted.id, { status: "saved" }).expect(200);

      expect(ids((await loadFolder(user, folder.id)).stamps).toSorted()).toEqual(
        [kept.id, drafted.id].toSorted(),
      );
    });
  });

  describe("listing", () => {
    it("lists folders in the order they were made, each with its first six stamps", async () => {
      const user = await signUpTestUser(app);
      const stamps = [];

      for (let index = 0; index < 8; index += 1) {
        stamps.push(await createStamp(user));
      }

      const first = await createFolder(user, folderBody([stamps[0]!.id]));
      const second = await createFolder(user, folderBody([], { name: "Office" }));

      for (let count = 2; count <= stamps.length; count += 1) {
        await putFolder(user, first.id, folderBody(ids(stamps.slice(0, count)))).expect(200);
      }

      const folders = await listFolders(user);

      expect(ids(folders)).toEqual([first.id, second.id]);
      expect(folders[0]?.total).toBe(8);
      expect(ids(folders[0]?.previewStamps ?? [])).toEqual(ids(stamps.slice(2).toReversed()));
      expect(folders[1]).toMatchObject({ total: 0, previewStamps: [] });
    });

    it("puts the stamp added last first on the envelope, even an older one", async () => {
      const user = await signUpTestUser(app);
      const [older, newer] = [await createStamp(user), await createStamp(user)];
      const folder = await createFolder(user, folderBody([newer.id]));

      await putFolder(user, folder.id, folderBody([newer.id, older.id])).expect(200);

      expect(ids((await listFolders(user))[0]?.previewStamps ?? [])).toEqual([older.id, newer.id]);
    });

    it("keeps the envelope's stamps in place when a folder is only renamed", async () => {
      const user = await signUpTestUser(app);
      const [addedLast, addedFirst] = [await createStamp(user), await createStamp(user)];
      const folder = await createFolder(user, folderBody([addedFirst.id]));

      await putFolder(user, folder.id, folderBody([addedFirst.id, addedLast.id])).expect(200);
      await putFolder(
        user,
        folder.id,
        folderBody([addedFirst.id, addedLast.id], { name: "Renamed" }),
      ).expect(200);

      expect(ids((await listFolders(user))[0]?.previewStamps ?? [])).toEqual([
        addedLast.id,
        addedFirst.id,
      ]);
    });

    it("starts a new folder's stamps in collection order", async () => {
      const user = await signUpTestUser(app);
      const [oldest, , newest] = [
        await createStamp(user),
        await createStamp(user),
        await createStamp(user),
      ];
      const folder = await createFolder(user, folderBody([oldest.id, newest.id]));

      expect(ids((await loadFolder(user, folder.id)).stamps)).toEqual([newest.id, oldest.id]);
    });

    it("lists only your own folders", async () => {
      const user = await signUpTestUser(app);
      const other = await signUpTestUser(app);

      await createFolder(other, folderBody([]));

      expect(await listFolders(user)).toEqual([]);
    });
  });

  describe("ordering", () => {
    it("puts stamps added to a folder first in that folder, in collection order", async () => {
      const user = await signUpTestUser(app);
      const [older, newer, kept] = [
        await createStamp(user),
        await createStamp(user),
        await createStamp(user),
      ];
      const folder = await createFolder(user, folderBody([kept.id]));

      await putFolder(user, folder.id, folderBody([kept.id, older.id, newer.id])).expect(200);

      expect(ids((await loadFolder(user, folder.id)).stamps)).toEqual([
        newer.id,
        older.id,
        kept.id,
      ]);
    });

    it("moves a stamp right after the given stamp in its folder", async () => {
      const user = await signUpTestUser(app);
      const [first, second, third] = [
        await createStamp(user),
        await createStamp(user),
        await createStamp(user),
      ];
      const folder = await createFolder(user, folderBody([first.id, second.id, third.id]));

      await moveFolderStamp(user, folder.id, third.id, { afterId: first.id }).expect(204);

      expect(ids((await loadFolder(user, folder.id)).stamps)).toEqual([
        second.id,
        first.id,
        third.id,
      ]);
    });

    it("moves a stamp to the front of its folder when no stamp is given", async () => {
      const user = await signUpTestUser(app);
      const [first, second, third] = [
        await createStamp(user),
        await createStamp(user),
        await createStamp(user),
      ];
      const folder = await createFolder(user, folderBody([first.id, second.id, third.id]));

      await moveFolderStamp(user, folder.id, first.id, { afterId: null }).expect(204);

      expect(ids((await loadFolder(user, folder.id)).stamps)).toEqual([
        first.id,
        third.id,
        second.id,
      ]);
    });

    it("keeps a stamp's place in one folder when it moves in another", async () => {
      const user = await signUpTestUser(app);
      const [first, second] = [await createStamp(user), await createStamp(user)];
      const moved = await createFolder(user, folderBody([first.id, second.id]));
      const kept = await createFolder(user, folderBody([first.id, second.id]));

      await moveFolderStamp(user, moved.id, second.id, { afterId: first.id }).expect(204);

      expect(ids((await loadFolder(user, moved.id)).stamps)).toEqual([first.id, second.id]);
      expect(ids((await loadFolder(user, kept.id)).stamps)).toEqual([second.id, first.id]);
    });

    it("keeps a folder's order when the collection's order changes", async () => {
      const user = await signUpTestUser(app);
      const [first, second] = [await createStamp(user), await createStamp(user)];
      const folder = await createFolder(user, folderBody([first.id, second.id]));

      await moveStamp(user, second.id, { afterId: first.id }).expect(204);

      expect(ids((await loadFolder(user, folder.id)).stamps)).toEqual([second.id, first.id]);
    });

    it("shows a folder's first six stamps on its envelope", async () => {
      const user = await signUpTestUser(app);
      const stamps: Stamp[] = [];

      for (let index = 0; index < 7; index += 1) {
        stamps.push(await createStamp(user));
      }

      const folder = await createFolder(user, folderBody(ids(stamps)));

      await moveFolderStamp(user, folder.id, stamps[0]!.id, { afterId: null }).expect(204);

      expect(ids((await listFolders(user))[0]?.previewStamps ?? [])).toEqual([
        stamps[0]!.id,
        stamps[6]!.id,
        stamps[5]!.id,
        stamps[4]!.id,
        stamps[3]!.id,
        stamps[2]!.id,
      ]);
    });

    it("applies every move in a folder when several arrive at the same time", async () => {
      const user = await signUpTestUser(app);
      const [anchors, movers] = await Promise.all([
        Promise.all(Array.from({ length: SIMULTANEOUS_MOVES }, () => createStamp(user))),
        Promise.all(Array.from({ length: SIMULTANEOUS_MOVES }, () => createStamp(user))),
      ]);

      const folder = await createFolder(user, folderBody(ids([...anchors, ...movers])));
      const responses = await Promise.all(
        movers.map((mover, index) =>
          moveFolderStamp(user, folder.id, mover.id, { afterId: anchors[index]!.id }),
        ),
      );
      const order = ids((await loadFolder(user, folder.id)).stamps);

      expect(responses.map((response) => response.status)).toEqual(
        Array<number>(SIMULTANEOUS_MOVES).fill(204),
      );
      expect(movers.map((mover) => order.indexOf(mover.id))).toEqual(
        anchors.map((anchor) => order.indexOf(anchor.id) + 1),
      );
    });

    it("returns 404 for a stamp that isn't in the folder", async () => {
      const user = await signUpTestUser(app);
      const [inside, outside] = [await createStamp(user), await createStamp(user)];
      const folder = await createFolder(user, folderBody([inside.id]));

      const response = await moveFolderStamp(user, folder.id, outside.id, { afterId: null }).expect(
        404,
      );

      expect(apiErrorSchema.parse(response.body).code).toBe("STAMP_NOT_FOUND");
    });

    it("returns 400 when the stamp to follow isn't in the folder", async () => {
      const user = await signUpTestUser(app);
      const [inside, outside] = [await createStamp(user), await createStamp(user)];
      const folder = await createFolder(user, folderBody([inside.id]));

      const response = await moveFolderStamp(user, folder.id, inside.id, {
        afterId: outside.id,
      }).expect(400);

      expect(apiErrorSchema.parse(response.body).code).toBe("AFTER_STAMP_UNAVAILABLE");
    });
  });

  it("returns 404 for another user's folder", async () => {
    const user = await signUpTestUser(app);
    const owner = await signUpTestUser(app);
    const folder = await createFolder(owner, folderBody([]));

    for (const response of [
      await getFolder(user, folder.id).expect(404),
      await putFolder(user, folder.id, folderBody([])).expect(404),
      await deleteFolder(user, folder.id).expect(404),
      await moveFolderStamp(user, folder.id, MISSING_ID, { afterId: null }).expect(404),
    ]) {
      expect(apiErrorSchema.parse(response.body).code).toBe("FOLDER_NOT_FOUND");
    }

    expect(await loadFolder(owner, folder.id)).toEqual(folder);
  });

  it("hides a stamp from its folders while it's a draft and shows it again once saved", async () => {
    const user = await signUpTestUser(app);
    const [kept, drafted] = [await createStamp(user), await createStamp(user)];
    const folder = await createFolder(user, folderBody([kept.id, drafted.id]));

    await patchStamp(user, drafted.id, { status: "draft" }).expect(200);

    expect(ids((await loadFolder(user, folder.id)).stamps)).toEqual([kept.id]);
    expect((await listFolders(user))[0]).toMatchObject({ total: 1 });

    await patchStamp(user, drafted.id, { status: "saved" }).expect(200);

    expect(ids((await loadFolder(user, folder.id)).stamps).toSorted()).toEqual(
      [kept.id, drafted.id].toSorted(),
    );
    expect((await listFolders(user))[0]).toMatchObject({ total: 2 });
  });

  it("keeps the stamps when a folder is deleted", async () => {
    const user = await signUpTestUser(app);
    const stamp = await createStamp(user);
    const folder = await createFolder(user, folderBody([stamp.id]));

    await deleteFolder(user, folder.id).expect(204);

    await getFolder(user, folder.id).expect(404);
    expect(ids(await listAllStamps(user))).toEqual([stamp.id]);
  });

  it("takes a deleted stamp out of its folders", async () => {
    const user = await signUpTestUser(app);
    const [kept, deleted] = [await createStamp(user), await createStamp(user)];
    const folder = await createFolder(user, folderBody([kept.id, deleted.id]));

    await deleteStamp(user, deleted.id).expect(204);

    expect(ids((await loadFolder(user, folder.id)).stamps)).toEqual([kept.id]);
    expect((await listFolders(user))[0]).toMatchObject({ total: 1 });
  });
});
