import { STAMP_STATUSES, type StampDesign } from "@scend/contracts";
import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "../auth/auth.schema.ts";
import { fragrances } from "../catalog/catalog.schema.ts";
import { images } from "../images/images.schema.ts";

export const PICTURE_IMAGE_ID_UNIQUE = "stamps_picture_image_id_unique";
export const PHOTO_IMAGE_ID_UNIQUE = "stamp_photos_image_id_unique";
export const USER_ID_FRAGRANCE_ID_UNIQUE = "stamps_user_id_fragrance_id_unique";

export const stampStatus = pgEnum("stamp_status", STAMP_STATUSES);

export const stamps = pgTable(
  "stamps",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    fragranceId: uuid("fragrance_id")
      .notNull()
      .references(() => fragrances.id, { onDelete: "restrict" }),
    status: stampStatus("status").notNull(),
    design: jsonb("design").$type<StampDesign>().notNull(),
    pictureImageId: uuid("picture_image_id")
      .notNull()
      .unique(PICTURE_IMAGE_ID_UNIQUE)
      .references(() => images.id, { onDelete: "restrict" }),
    position: integer("position"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => sql`now()`),
  },
  (table) => [
    index("stamps_user_id_updated_at_idx").on(table.userId, table.updatedAt),
    index("stamps_user_id_position_idx").on(table.userId, table.position),
    index("stamps_fragrance_id_idx").on(table.fragranceId),
    unique(USER_ID_FRAGRANCE_ID_UNIQUE).on(table.userId, table.fragranceId),
    check(
      "stamps_position_only_when_saved",
      sql`(${table.status} = 'saved') = (${table.position} is not null)`,
    ),
  ],
);

export const stampPhotos = pgTable(
  "stamp_photos",
  {
    stampId: uuid("stamp_id")
      .notNull()
      .references(() => stamps.id, { onDelete: "cascade" }),
    imageId: uuid("image_id")
      .notNull()
      .unique(PHOTO_IMAGE_ID_UNIQUE)
      .references(() => images.id, { onDelete: "restrict" }),
    position: integer("position").notNull(),
  },
  (table) => [primaryKey({ columns: [table.stampId, table.position] })],
);
