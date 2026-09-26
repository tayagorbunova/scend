import type { StorageService } from "../src/storage/storage.service.ts";

type StoredFile = {
  body: Buffer;
  contentType: string;
};

export class FakeStorage implements Pick<
  StorageService,
  "saveFile" | "deleteFile" | "createSignedReadUrl"
> {
  readonly files = new Map<string, StoredFile>();
  readonly deletedKeys: string[] = [];

  saveFile(key: string, body: Buffer, contentType: string) {
    this.files.set(key, { body, contentType });

    return Promise.resolve();
  }

  deleteFile(key: string) {
    this.files.delete(key);
    this.deletedKeys.push(key);

    return Promise.resolve();
  }

  createSignedReadUrl(key: string) {
    return Promise.resolve(`https://storage.test/${key}`);
  }
}
