import { randomUUID } from "node:crypto";
import { HttpStatus, Injectable, Logger } from "@nestjs/common";
import {
  DAILY_CUTOUT_LIMIT,
  type DiaryPhoto,
  type StampArtwork,
  type UploadedPhoto,
  type UploadedStampPicture,
  type UploadPhotoRequest,
} from "@scend/contracts";
import { and, eq, gt, inArray, sql } from "drizzle-orm";
import type { SessionUser } from "../auth/session-user.ts";
import {
  BackgroundRemover,
  type BackgroundRemovalResult,
} from "../background-removal/background-remover.ts";
import { DatabaseService } from "../database/database.service.ts";
import type { DatabaseTransaction } from "../database/database-types.ts";
import { ApiException } from "../errors/api.exception.ts";
import { StorageService } from "../storage/storage.service.ts";
import { getCutoutWarning } from "./helpers/cutout-warning.ts";
import { cutoutUsage, images } from "./images.schema.ts";
import {
  encodeCutout,
  preparePhoto,
  processDiaryPhoto,
  processStampPhoto,
  type EncodedImage,
  type PhotoPreparation,
} from "./helpers/photo-processing.ts";
import {
  processStampPicture,
  type StampPictureProcessing,
} from "./helpers/stamp-picture-processing.ts";

type ApiErrorDetails = ConstructorParameters<typeof ApiException>;

type ImageRow = typeof images.$inferSelect;

type CutoutUsageRow = typeof cutoutUsage.$inferSelect;

type PreparationFailure = Exclude<PhotoPreparation["status"], "prepared">;

type StampPictureFailure = Exclude<StampPictureProcessing["status"], "processed">;

type RemovalFailure = Exclude<BackgroundRemovalResult["status"], "removed">;

type StampImageIds = Pick<StampArtwork, "pictureImageId" | "photoImageId">;

export type StampImagesCheck =
  | { status: "usable" }
  | { status: "picture_unavailable" }
  | { status: "photo_unavailable" }
  | { status: "photo_is_not_a_photo" };

type CutoutReservation =
  { status: "reserved"; id: CutoutUsageRow["id"] } | { status: "limit_reached" };

type StampPhoto = {
  image: EncodedImage;
  warning: UploadedPhoto["warning"];
};

const WEBP_CONTENT_TYPE = "image/webp";

const PREPARATION_ERRORS: Record<PreparationFailure, ApiErrorDetails> = {
  unreadable: [HttpStatus.BAD_REQUEST, "UNREADABLE_IMAGE", "The file isn't a readable image"],
  heic: [
    HttpStatus.UNSUPPORTED_MEDIA_TYPE,
    "HEIC_NOT_SUPPORTED",
    "HEIC photos aren't supported yet, please use JPEG or PNG",
  ],
  unsupported: [
    HttpStatus.UNSUPPORTED_MEDIA_TYPE,
    "UNSUPPORTED_IMAGE_TYPE",
    "Only JPEG, PNG and WebP photos are supported",
  ],
  too_many_pixels: [
    HttpStatus.BAD_REQUEST,
    "TOO_MANY_PIXELS",
    "The photo has more than 64 megapixels",
  ],
};

const STAMP_PICTURE_ERRORS: Record<StampPictureFailure, ApiErrorDetails> = {
  unreadable: PREPARATION_ERRORS.unreadable,
  unsupported: [
    HttpStatus.UNSUPPORTED_MEDIA_TYPE,
    "UNSUPPORTED_IMAGE_TYPE",
    "Stamp pictures must be PNG or WebP",
  ],
  too_many_pixels: [
    HttpStatus.BAD_REQUEST,
    "TOO_MANY_PIXELS",
    "The stamp picture has more pixels than the limit",
  ],
};

const REMOVAL_ERRORS: Record<RemovalFailure, ApiErrorDetails> = {
  too_slow: [
    HttpStatus.GATEWAY_TIMEOUT,
    "BACKGROUND_REMOVAL_TOO_SLOW",
    "Removing the background took too long. Please try again.",
  ],
  unavailable: [
    HttpStatus.BAD_GATEWAY,
    "BACKGROUND_REMOVAL_UNAVAILABLE",
    "Removing the background isn't working right now. Please try again in a moment.",
  ],
  rejected: [
    HttpStatus.BAD_REQUEST,
    "CANNOT_CUT_OUT",
    "This photo can't be cut out. Please try another one.",
  ],
};

const DAILY_LIMIT_ERROR: ApiErrorDetails = [
  HttpStatus.TOO_MANY_REQUESTS,
  "DAILY_LIMIT_REACHED",
  `You've reached today's limit of ${DAILY_CUTOUT_LIMIT} cutouts. Please try again tomorrow.`,
];

function toStorageKey(userId: ImageRow["userId"], imageId: ImageRow["id"]) {
  return `users/${userId}/${imageId}.webp`;
}

function toThumbnailStorageKey(userId: ImageRow["userId"], imageId: ImageRow["id"]) {
  return `users/${userId}/${imageId}-thumbnail.webp`;
}

@Injectable()
export class ImagesService {
  private readonly logger = new Logger(ImagesService.name);

  constructor(
    private readonly database: DatabaseService,
    private readonly storage: StorageService,
    private readonly backgroundRemover: BackgroundRemover,
  ) {}

  private reserveCutout(userId: SessionUser["id"]) {
    return this.database.db.transaction(async (tx): Promise<CutoutReservation> => {
      await tx.execute(
        sql`select pg_advisory_xact_lock(hashtextextended(${`cutout_usage:${userId}`}, 0))`,
      );

      const recentCutouts = await tx.$count(
        cutoutUsage,
        and(
          eq(cutoutUsage.userId, userId),
          gt(cutoutUsage.createdAt, sql`now() - interval '24 hours'`),
        ),
      );

      if (recentCutouts >= DAILY_CUTOUT_LIMIT) {
        return { status: "limit_reached" };
      }

      const id = randomUUID();

      await tx.insert(cutoutUsage).values({ id, userId });

      return { status: "reserved", id };
    });
  }

  private async releaseCutout(reservationId: CutoutUsageRow["id"]) {
    await this.database.db.delete(cutoutUsage).where(eq(cutoutUsage.id, reservationId));
  }

  async lockImages(tx: DatabaseTransaction, userId: SessionUser["id"], imageIds: ImageRow["id"][]) {
    await tx
      .select({ id: images.id })
      .from(images)
      .where(and(inArray(images.id, imageIds), eq(images.userId, userId)))
      .orderBy(images.id)
      .for("update");
  }

  async checkStampImages(
    tx: DatabaseTransaction,
    userId: SessionUser["id"],
    { pictureImageId, photoImageId }: StampImageIds,
  ): Promise<StampImagesCheck> {
    const imageIds = photoImageId ? [pictureImageId, photoImageId] : [pictureImageId];

    const ownImages = await tx
      .select({ id: images.id, kind: images.kind })
      .from(images)
      .where(and(inArray(images.id, imageIds), eq(images.userId, userId)))
      .orderBy(images.id)
      .for("update");

    const picture = ownImages.find((image) => image.id === pictureImageId);

    if (picture?.kind !== "stamp_picture") {
      return { status: "picture_unavailable" };
    }

    if (photoImageId === null) {
      return { status: "usable" };
    }

    const photo = ownImages.find((image) => image.id === photoImageId);

    if (!photo) {
      return { status: "photo_unavailable" };
    }

    if (photo.kind !== "photo") {
      return { status: "photo_is_not_a_photo" };
    }

    return { status: "usable" };
  }

  async releaseImages(tx: DatabaseTransaction, imageIds: ImageRow["id"][]) {
    const released = await tx.delete(images).where(inArray(images.id, imageIds)).returning({
      storageKey: images.storageKey,
      thumbnailStorageKey: images.thumbnailStorageKey,
    });

    return released.flatMap((image) =>
      image.thumbnailStorageKey
        ? [image.storageKey, image.thumbnailStorageKey]
        : [image.storageKey],
    );
  }

  async deleteFiles(keys: string[]) {
    const results = await Promise.allSettled(keys.map((key) => this.storage.deleteFile(key)));

    results.forEach((result, index) => {
      if (result.status === "rejected") {
        this.logger.error(`Could not delete the file ${keys[index]}`, String(result.reason));
      }
    });
  }

  async createDisplayUrls(tx: DatabaseTransaction, imageIds: ImageRow["id"][]) {
    const rows = await tx
      .select({
        id: images.id,
        storageKey: images.storageKey,
        thumbnailStorageKey: images.thumbnailStorageKey,
      })
      .from(images)
      .where(inArray(images.id, imageIds));

    const urls = await Promise.all(
      rows.map(async (row) => {
        const url = await this.storage.createSignedReadUrl(
          row.thumbnailStorageKey ?? row.storageKey,
        );

        return [row.id, url] as const;
      }),
    );

    return new Map(urls);
  }

  async areOwnDiaryPhotos(
    tx: DatabaseTransaction,
    userId: SessionUser["id"],
    imageIds: ImageRow["id"][],
  ) {
    if (imageIds.length === 0) {
      return true;
    }

    const ownImages = await tx
      .select({ kind: images.kind })
      .from(images)
      .where(and(inArray(images.id, imageIds), eq(images.userId, userId)))
      .orderBy(images.id)
      .for("update");

    return (
      ownImages.length === imageIds.length &&
      ownImages.every((image) => image.kind === "diary_photo")
    );
  }

  async createDiaryPhotos(tx: DatabaseTransaction, imageIds: ImageRow["id"][]) {
    if (imageIds.length === 0) {
      return new Map<ImageRow["id"], DiaryPhoto>();
    }

    const rows = await tx
      .select({
        id: images.id,
        storageKey: images.storageKey,
        width: images.width,
        height: images.height,
      })
      .from(images)
      .where(and(inArray(images.id, imageIds), eq(images.kind, "diary_photo")));

    const photos = await Promise.all(
      rows.map(async (row): Promise<[ImageRow["id"], DiaryPhoto]> => {
        if (row.width === null || row.height === null) {
          throw new Error(`Diary photo ${row.id} has no size`);
        }

        const url = await this.storage.createSignedReadUrl(row.storageKey);

        return [row.id, { id: row.id, url, width: row.width, height: row.height }];
      }),
    );

    return new Map(photos);
  }

  private async cutOut(userId: SessionUser["id"], file: Buffer): Promise<StampPhoto> {
    const preparation = await preparePhoto(file);

    if (preparation.status !== "prepared") {
      throw new ApiException(...PREPARATION_ERRORS[preparation.status]);
    }

    const reservation = await this.reserveCutout(userId);

    if (reservation.status === "limit_reached") {
      throw new ApiException(...DAILY_LIMIT_ERROR);
    }

    const removal = await this.backgroundRemover.removeBackground(preparation.photo);

    if (removal.status !== "removed") {
      await this.releaseCutout(reservation.id);

      throw new ApiException(...REMOVAL_ERRORS[removal.status]);
    }

    const [image, warning] = await Promise.all([
      encodeCutout(removal.cutout),
      getCutoutWarning({
        photo: preparation.photo.data,
        cutout: removal.cutout,
        uncertaintyScore: removal.uncertaintyScore,
      }),
    ]);

    return { image, warning };
  }

  private async keepBackground(file: Buffer): Promise<StampPhoto> {
    const processing = await processStampPhoto(file);

    if (processing.status !== "processed") {
      throw new ApiException(...PREPARATION_ERRORS[processing.status]);
    }

    return { image: processing.photo, warning: null };
  }

  async uploadPhoto(
    userId: SessionUser["id"],
    file: Buffer,
    request: UploadPhotoRequest,
  ): Promise<UploadedPhoto> {
    const { image, warning } = request.removeBackground
      ? await this.cutOut(userId, file)
      : await this.keepBackground(file);
    const id = randomUUID();
    const storageKey = toStorageKey(userId, id);

    await this.storage.saveFile(storageKey, image.data, WEBP_CONTENT_TYPE);
    await this.database.db.insert(images).values({ id, userId, kind: "photo", storageKey });

    return {
      id,
      url: await this.storage.createSignedReadUrl(storageKey),
      width: image.width,
      height: image.height,
      warning,
    };
  }

  async uploadDiaryPhoto(userId: SessionUser["id"], file: Buffer): Promise<DiaryPhoto> {
    const processing = await processDiaryPhoto(file);

    if (processing.status !== "processed") {
      throw new ApiException(...PREPARATION_ERRORS[processing.status]);
    }

    const { data, width, height } = processing.photo;
    const id = randomUUID();
    const storageKey = toStorageKey(userId, id);

    await this.storage.saveFile(storageKey, data, WEBP_CONTENT_TYPE);
    await this.database.db
      .insert(images)
      .values({ id, userId, kind: "diary_photo", storageKey, width, height });

    return { id, url: await this.storage.createSignedReadUrl(storageKey), width, height };
  }

  async uploadStampPicture(userId: SessionUser["id"], file: Buffer): Promise<UploadedStampPicture> {
    const processing = await processStampPicture(file);

    if (processing.status !== "processed") {
      throw new ApiException(...STAMP_PICTURE_ERRORS[processing.status]);
    }

    const id = randomUUID();
    const storageKey = toStorageKey(userId, id);
    const thumbnailStorageKey = toThumbnailStorageKey(userId, id);

    await Promise.all([
      this.storage.saveFile(storageKey, processing.picture.full.data, WEBP_CONTENT_TYPE),
      this.storage.saveFile(
        thumbnailStorageKey,
        processing.picture.thumbnail.data,
        WEBP_CONTENT_TYPE,
      ),
    ]);
    await this.database.db
      .insert(images)
      .values({ id, userId, kind: "stamp_picture", storageKey, thumbnailStorageKey });

    return { id };
  }
}
