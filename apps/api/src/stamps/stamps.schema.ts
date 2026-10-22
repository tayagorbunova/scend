import { STAMP_STATUSES, type StampDesign } from "@scend/contracts";
import { sql } from "drizzle-orm";
import { check, index, jsonb, pgEnum, pgTable, timestamp, uuid } from "drizzle-orm/pg-core";
import { users } from "../auth/auth.schema.ts";
import { perfumes } from "../catalog/catalog.schema.ts";
import { images } from "../images/images.schema.ts";

export const PICTURE_IMAGE_ID_UNIQUE = "stamps_picture_image_id_unique";
export const PHOTO_IMAGE_ID_UNIQUE = "stamps_photo_image_id_unique";

export const stampStatus = pgEnum("stamp_status", STAMP_STATUSES);

export const stamps = pgTable(
  "stamps",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    perfumeId: uuid("perfume_id")
      .notNull()
      .references(() => perfumes.id, { onDelete: "restrict" }),
    status: stampStatus("status").notNull(),
    design: jsonb("design").$type<StampDesign>().notNull(),
    pictureImageId: uuid("picture_image_id")
      .notNull()
      .unique(PICTURE_IMAGE_ID_UNIQUE)
      .references(() => images.id, { onDelete: "restrict" }),
    photoImageId: uuid("photo_image_id")
      .unique(PHOTO_IMAGE_ID_UNIQUE)
      .references(() => images.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => sql`now()`),
  },
  (table) => [
    index("stamps_user_id_updated_at_idx").on(table.userId, table.updatedAt),
    index("stamps_perfume_id_idx").on(table.perfumeId),
    check(
      "stamps_photo_image_id_matches_design",
      sql`${table.design} ? 'photo' and (${table.design} -> 'photo' = 'null'::jsonb) = (${table.photoImageId} is null)`,
    ),
  ],
);
