import { randomUUID } from "node:crypto";
import { Injectable } from "@nestjs/common";
import type { UploadedPhoto } from "@scend/contracts";
import { DatabaseService } from "../db/database.service.ts";
import { images } from "../db/schema/index.ts";
import { StorageService } from "../storage/storage.service.ts";
import { processPhoto } from "./image-processing.ts";

type ImageRow = typeof images.$inferSelect;

const WEBP_CONTENT_TYPE = "image/webp";

function getStorageKey(userId: ImageRow["userId"], imageId: ImageRow["id"]) {
  return `users/${userId}/${imageId}.webp`;
}

@Injectable()
export class ImagesService {
  constructor(
    private readonly database: DatabaseService,
    private readonly storage: StorageService,
  ) {}

  async uploadPhoto(userId: ImageRow["userId"], file: Buffer): Promise<UploadedPhoto> {
    const photo = await processPhoto(file);
    const id = randomUUID();
    const storageKey = getStorageKey(userId, id);

    await this.storage.saveFile(storageKey, photo.data, WEBP_CONTENT_TYPE);

    await this.database.db.insert(images).values({
      id,
      userId,
      kind: "photo",
      storageKey,
      width: photo.width,
      height: photo.height,
    });

    return {
      id,
      url: await this.storage.createSignedReadUrl(storageKey),
      width: photo.width,
      height: photo.height,
    };
  }
}
