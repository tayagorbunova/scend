import type { StorageService } from "../../src/storage/index.ts";

type StoredFile = {
  body: Buffer;
  contentType: string;
};

export class FakeStorage implements Pick<StorageService, "saveFile" | "createSignedReadUrl"> {
  readonly files = new Map<string, StoredFile>();

  saveFile(key: string, body: Buffer, contentType: string) {
    this.files.set(key, { body, contentType });

    return Promise.resolve();
  }

  createSignedReadUrl(key: string) {
    return Promise.resolve(`https://storage.test/${key}`);
  }
}
