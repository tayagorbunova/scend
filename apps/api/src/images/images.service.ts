import { randomUUID } from "node:crypto";
import {
  BadGatewayException,
  BadRequestException,
  GatewayTimeoutException,
  HttpException,
  HttpStatus,
  Injectable,
} from "@nestjs/common";
import {
  DAILY_CUTOUT_LIMIT,
  type UploadedPhoto,
  type UploadedStampPicture,
} from "@scend/contracts";
import { and, eq, gt, sql } from "drizzle-orm";
import {
  BackgroundRemover,
  type BackgroundRemovalResult,
} from "../background-removal/background-remover.ts";
import { DatabaseService } from "../db/database.service.ts";
import { cutoutUsage, images } from "../db/schema/index.ts";
import { StorageService } from "../storage/storage.service.ts";
import { getCutoutWarning } from "./cutout-warning.ts";
import { encodeCutout, preparePhoto, processStampPicture } from "./image-processing.ts";

type ImageRow = typeof images.$inferSelect;
type RemovalFailure = Exclude<BackgroundRemovalResult["status"], "removed">;

const WEBP_CONTENT_TYPE = "image/webp";
const DAILY_LIMIT_MESSAGE = `You've reached today's limit of ${DAILY_CUTOUT_LIMIT} photos. Please try again tomorrow.`;
const TOO_SLOW_MESSAGE = "Removing the background took too long. Please try again.";
const UNAVAILABLE_MESSAGE =
  "Removing the background isn't working right now. Please try again in a moment.";
const CANNOT_CUT_OUT_MESSAGE = "This photo can't be cut out. Please try another one.";

const REMOVAL_FAILURE_EXCEPTIONS: Record<RemovalFailure, () => HttpException> = {
  too_slow: () => new GatewayTimeoutException(TOO_SLOW_MESSAGE),
  unavailable: () => new BadGatewayException(UNAVAILABLE_MESSAGE),
  rejected: () => new BadRequestException(CANNOT_CUT_OUT_MESSAGE),
};

function getStorageKey(userId: ImageRow["userId"], imageId: ImageRow["id"]) {
  return `users/${userId}/${imageId}.webp`;
}

function getThumbnailStorageKey(userId: ImageRow["userId"], imageId: ImageRow["id"]) {
  return `users/${userId}/${imageId}-thumbnail.webp`;
}

@Injectable()
export class ImagesService {
  constructor(
    private readonly database: DatabaseService,
    private readonly storage: StorageService,
    private readonly backgroundRemover: BackgroundRemover,
  ) {}

  private async checkDailyCutoutLimit(userId: ImageRow["userId"]) {
    const recentCutouts = await this.database.db.$count(
      cutoutUsage,
      and(
        eq(cutoutUsage.userId, userId),
        gt(cutoutUsage.createdAt, sql`now() - interval '24 hours'`),
      ),
    );

    if (recentCutouts >= DAILY_CUTOUT_LIMIT) {
      throw new HttpException(DAILY_LIMIT_MESSAGE, HttpStatus.TOO_MANY_REQUESTS);
    }
  }

  async uploadPhoto(userId: ImageRow["userId"], file: Buffer): Promise<UploadedPhoto> {
    await this.checkDailyCutoutLimit(userId);

    const photo = await preparePhoto(file);
    const removal = await this.backgroundRemover.removeBackground(photo);

    if (removal.status !== "removed") {
      throw REMOVAL_FAILURE_EXCEPTIONS[removal.status]();
    }

    const [cutout, warning] = await Promise.all([
      encodeCutout(removal.cutout),
      getCutoutWarning(photo, removal),
    ]);
    const id = randomUUID();
    const storageKey = getStorageKey(userId, id);

    await this.storage.saveFile(storageKey, cutout.data, WEBP_CONTENT_TYPE);

    await this.database.db.transaction(async (tx) => {
      await tx.insert(images).values({
        id,
        userId,
        kind: "photo",
        storageKey,
        width: cutout.width,
        height: cutout.height,
      });
      await tx.insert(cutoutUsage).values({ userId });
    });

    return {
      id,
      url: await this.storage.createSignedReadUrl(storageKey),
      width: cutout.width,
      height: cutout.height,
      warning,
    };
  }

  async uploadStampPicture(
    userId: ImageRow["userId"],
    file: Buffer,
  ): Promise<UploadedStampPicture> {
    const picture = await processStampPicture(file);
    const id = randomUUID();
    const storageKey = getStorageKey(userId, id);
    const thumbnailStorageKey = getThumbnailStorageKey(userId, id);

    await Promise.all([
      this.storage.saveFile(storageKey, picture.full.data, WEBP_CONTENT_TYPE),
      this.storage.saveFile(thumbnailStorageKey, picture.thumbnail.data, WEBP_CONTENT_TYPE),
    ]);

    await this.database.db.insert(images).values({
      id,
      userId,
      kind: "stamp_picture",
      storageKey,
      thumbnailStorageKey,
      width: picture.full.width,
      height: picture.full.height,
    });

    return { id };
  }
}
