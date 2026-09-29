import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import type {
  CreateStampRequest,
  Stamp,
  StampDesign,
  StampFragrance,
  UpdateStampRequest,
} from "@scend/contracts";
import { and, desc, eq, inArray, isNull, ne, or } from "drizzle-orm";
import type { SessionUser } from "../auth/auth.types.ts";
import { DatabaseService } from "../db/database.service.ts";
import { brands, fragrances, getPhotoImageId, images, stamps } from "../db/schema/index.ts";
import { StorageService } from "../storage/storage.service.ts";

type StampRow = typeof stamps.$inferSelect;
type ImageRow = typeof images.$inferSelect;
type DatabaseTransaction = Parameters<Parameters<DatabaseService["db"]["transaction"]>[0]>[0];

function getPhotoId(design: StampDesign) {
  return design.image?.imageId ?? null;
}

function getImageIds(design: StampDesign, pictureImageId: StampRow["pictureImageId"]) {
  const imageIds = [pictureImageId];
  const photoId = getPhotoId(design);

  if (photoId) {
    imageIds.push(photoId);
  }

  return imageIds;
}

function getReplacedImageIds(previous: StampRow, updated: StampRow) {
  const replacedImageIds: ImageRow["id"][] = [];
  const previousPhotoId = getPhotoId(previous.design);

  if (previous.pictureImageId !== updated.pictureImageId) {
    replacedImageIds.push(previous.pictureImageId);
  }

  if (previousPhotoId && previousPhotoId !== getPhotoId(updated.design)) {
    replacedImageIds.push(previousPhotoId);
  }

  return replacedImageIds;
}

function getStorageKeys(image: ImageRow) {
  const keys = [image.storageKey];

  if (image.thumbnailStorageKey) {
    keys.push(image.thumbnailStorageKey);
  }

  return keys;
}

@Injectable()
export class StampsService {
  private readonly logger = new Logger(StampsService.name);

  constructor(
    private readonly database: DatabaseService,
    private readonly storage: StorageService,
  ) {}

  private async buildStamp(
    row: StampRow,
    imagesById: Map<ImageRow["id"], ImageRow>,
    fragrancesById: Map<StampFragrance["id"], StampFragrance>,
  ): Promise<Stamp> {
    const picture = imagesById.get(row.pictureImageId);

    if (!picture?.thumbnailStorageKey) {
      throw new Error(`Stamp ${row.id} has no stamp picture`);
    }

    const fragrance = fragrancesById.get(row.fragranceId);

    if (!fragrance) {
      throw new Error(`Stamp ${row.id} has no perfume`);
    }

    const photoId = getPhotoId(row.design);
    const photo = photoId ? imagesById.get(photoId) : undefined;
    let photoUrl: string | null = null;

    if (photo) {
      photoUrl = await this.storage.createSignedReadUrl(photo.storageKey);
    }

    return {
      id: row.id,
      status: row.status,
      design: row.design,
      fragrance,
      pictureUrl: await this.storage.createSignedReadUrl(picture.storageKey),
      thumbnailUrl: await this.storage.createSignedReadUrl(picture.thumbnailStorageKey),
      photoUrl,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  private async findStampFragrances(fragranceIds: StampFragrance["id"][]) {
    if (fragranceIds.length === 0) {
      return new Map<StampFragrance["id"], StampFragrance>();
    }

    const fragranceRows = await this.database.db
      .select({
        id: fragrances.id,
        name: fragrances.name,
        brand: { id: brands.id, name: brands.name },
      })
      .from(fragrances)
      .innerJoin(brands, eq(brands.id, fragrances.brandId))
      .where(inArray(fragrances.id, fragranceIds));

    return new Map(fragranceRows.map((fragrance) => [fragrance.id, fragrance]));
  }

  private async toStamps(rows: StampRow[]): Promise<Stamp[]> {
    const imageIds = rows.flatMap((row) => getImageIds(row.design, row.pictureImageId));
    let imageRows: ImageRow[] = [];

    if (imageIds.length > 0) {
      imageRows = await this.database.db.select().from(images).where(inArray(images.id, imageIds));
    }

    const imagesById = new Map(imageRows.map((image) => [image.id, image]));
    const fragrancesById = await this.findStampFragrances([
      ...new Set(rows.map((row) => row.fragranceId)),
    ]);

    return Promise.all(rows.map((row) => this.buildStamp(row, imagesById, fragrancesById)));
  }

  private async toStamp(row: StampRow): Promise<Stamp> {
    const [stamp] = await this.toStamps([row]);

    return stamp;
  }

  private async checkImages(
    userId: SessionUser["id"],
    design: StampDesign,
    pictureImageId: StampRow["pictureImageId"],
    savedStampId?: StampRow["id"],
  ) {
    const photoId = getPhotoId(design);
    const imageIds = getImageIds(design, pictureImageId);

    const ownImages = await this.database.db
      .select()
      .from(images)
      .where(and(inArray(images.id, imageIds), eq(images.userId, userId)));

    const hasPicture = ownImages.some(
      (image) => image.id === pictureImageId && image.kind === "stamp_picture",
    );

    if (!hasPicture) {
      throw new BadRequestException("pictureImageId must be one of your stamp pictures");
    }

    const photo = ownImages.find((image) => image.id === photoId);

    if (photoId && !photo) {
      throw new ConflictException("This photo is no longer available");
    }

    if (photo && photo.kind !== "photo") {
      throw new BadRequestException("design.image.imageId must be a photo");
    }

    const [stampWithPicture] = await this.database.db
      .select({ id: stamps.id })
      .from(stamps)
      .where(eq(stamps.pictureImageId, pictureImageId))
      .limit(1);

    if (stampWithPicture) {
      throw new BadRequestException("This stamp picture is already in use");
    }

    if (!photoId) {
      return;
    }

    const [otherStampWithPhoto] = await this.database.db
      .select({ id: stamps.id })
      .from(stamps)
      .where(
        and(
          eq(getPhotoImageId(stamps.design), photoId),
          savedStampId ? ne(stamps.id, savedStampId) : undefined,
        ),
      )
      .limit(1);

    if (otherStampWithPhoto) {
      throw new BadRequestException("This photo is already used by another stamp");
    }
  }

  private async checkFragrance(userId: SessionUser["id"], fragranceId: StampRow["fragranceId"]) {
    const [fragrance] = await this.database.db
      .select({ id: fragrances.id })
      .from(fragrances)
      .where(
        and(
          eq(fragrances.id, fragranceId),
          or(isNull(fragrances.ownerId), eq(fragrances.ownerId, userId)),
        ),
      )
      .limit(1);

    if (!fragrance) {
      throw new BadRequestException("fragranceId must be a shared perfume or one of yours");
    }
  }

  private async deleteImages(tx: DatabaseTransaction, imageIds: ImageRow["id"][]) {
    if (imageIds.length === 0) {
      return [];
    }

    const deletedImages = await tx.delete(images).where(inArray(images.id, imageIds)).returning();

    return deletedImages.flatMap(getStorageKeys);
  }

  private async deleteFiles(keys: string[]) {
    const results = await Promise.allSettled(keys.map((key) => this.storage.deleteFile(key)));

    results.forEach((result, index) => {
      if (result.status === "fulfilled") {
        return;
      }

      const error: unknown = result.reason;

      this.logger.error(
        `Could not delete the file ${keys[index]}`,
        error instanceof Error ? error.stack : undefined,
      );
    });
  }

  async listStamps(userId: SessionUser["id"]): Promise<Stamp[]> {
    const rows = await this.database.db
      .select()
      .from(stamps)
      .where(eq(stamps.userId, userId))
      .orderBy(desc(stamps.updatedAt));

    return this.toStamps(rows);
  }

  async getStamp(userId: SessionUser["id"], id: Stamp["id"]): Promise<Stamp> {
    const [row] = await this.database.db
      .select()
      .from(stamps)
      .where(and(eq(stamps.id, id), eq(stamps.userId, userId)));

    if (!row) {
      throw new NotFoundException("Stamp not found");
    }

    return this.toStamp(row);
  }

  async createStamp(userId: SessionUser["id"], stamp: CreateStampRequest): Promise<Stamp> {
    await this.checkImages(userId, stamp.design, stamp.pictureImageId);

    await this.checkFragrance(userId, stamp.fragranceId);

    const [row] = await this.database.db
      .insert(stamps)
      .values({
        userId,
        fragranceId: stamp.fragranceId,
        status: stamp.status,
        design: stamp.design,
        pictureImageId: stamp.pictureImageId,
      })
      .returning();

    return this.toStamp(row);
  }

  async updateStamp(
    userId: SessionUser["id"],
    id: Stamp["id"],
    changes: UpdateStampRequest,
  ): Promise<Stamp> {
    if (changes.design && changes.pictureImageId) {
      await this.checkImages(userId, changes.design, changes.pictureImageId, id);
    }

    const { row, replacedKeys } = await this.database.db.transaction(async (tx) => {
      const [previous] = await tx
        .select()
        .from(stamps)
        .where(and(eq(stamps.id, id), eq(stamps.userId, userId)))
        .for("update");

      if (!previous) {
        throw new NotFoundException("Stamp not found");
      }

      const [updated] = await tx
        .update(stamps)
        .set({
          status: changes.status,
          design: changes.design,
          pictureImageId: changes.pictureImageId,
        })
        .where(eq(stamps.id, id))
        .returning();

      const keys = await this.deleteImages(tx, getReplacedImageIds(previous, updated));

      return { row: updated, replacedKeys: keys };
    });

    await this.deleteFiles(replacedKeys);

    return this.toStamp(row);
  }

  async deleteStamp(userId: SessionUser["id"], id: Stamp["id"]): Promise<void> {
    const removedKeys = await this.database.db.transaction(async (tx) => {
      const [row] = await tx
        .delete(stamps)
        .where(and(eq(stamps.id, id), eq(stamps.userId, userId)))
        .returning();

      if (!row) {
        throw new NotFoundException("Stamp not found");
      }

      return this.deleteImages(tx, getImageIds(row.design, row.pictureImageId));
    });

    await this.deleteFiles(removedKeys);
  }
}
