import { randomUUID } from "node:crypto";
import { HttpStatus, Injectable } from "@nestjs/common";
import { DAILY_CUTOUT_LIMIT, type UploadedPhoto } from "@scend/contracts";
import { and, eq, gt, sql } from "drizzle-orm";
import type { SessionUser } from "../auth/index.ts";
import { BackgroundRemover, type BackgroundRemovalResult } from "../background-removal/index.ts";
import { DatabaseService } from "../database/index.ts";
import { ApiException } from "../errors/index.ts";
import { StorageService } from "../storage/index.ts";
import { getCutoutWarning } from "./cutout-warning.ts";
import { cutoutUsage, images } from "./images.schema.ts";
import { encodeCutout, preparePhoto, type PhotoPreparation } from "./photo-processing.ts";

type ApiErrorDetails = ConstructorParameters<typeof ApiException>;

type ImageRow = typeof images.$inferSelect;

type CutoutUsageRow = typeof cutoutUsage.$inferSelect;

type PreparationFailure = Exclude<PhotoPreparation["status"], "prepared">;

type RemovalFailure = Exclude<BackgroundRemovalResult["status"], "removed">;

type CutoutReservation =
  { status: "reserved"; id: CutoutUsageRow["id"] } | { status: "limit_reached" };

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
  `You've reached today's limit of ${DAILY_CUTOUT_LIMIT} photos. Please try again tomorrow.`,
];

function toStorageKey(userId: ImageRow["userId"], imageId: ImageRow["id"]) {
  return `users/${userId}/${imageId}.webp`;
}

@Injectable()
export class ImagesService {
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

  async uploadPhoto(userId: SessionUser["id"], file: Buffer): Promise<UploadedPhoto> {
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

    const [cutout, warning] = await Promise.all([
      encodeCutout(removal.cutout),
      getCutoutWarning({
        photo: preparation.photo.data,
        cutout: removal.cutout,
        uncertaintyScore: removal.uncertaintyScore,
      }),
    ]);
    const id = randomUUID();
    const storageKey = toStorageKey(userId, id);

    await this.storage.saveFile(storageKey, cutout.data, WEBP_CONTENT_TYPE);
    await this.database.db.insert(images).values({ id, userId, storageKey });

    return {
      id,
      url: await this.storage.createSignedReadUrl(storageKey),
      width: cutout.width,
      height: cutout.height,
      warning,
    };
  }
}
