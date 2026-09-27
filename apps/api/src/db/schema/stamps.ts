import { sql } from "drizzle-orm";
import {
  index,
  jsonb,
  pgEnum,
  pgTable,
  timestamp,
  uniqueIndex,
  uuid,
  type PgColumn,
} from "drizzle-orm/pg-core";
import { STAMP_STATUSES, type StampDesign } from "@scend/contracts";
import { users } from "./users.ts";
import { fragrances } from "./fragrances.ts";
import { images } from "./images.ts";

export function getPhotoImageId(design: PgColumn) {
  return sql`(${design}->'image'->>'imageId')`;
}

export const stampStatus = pgEnum("stamp_status", STAMP_STATUSES);

export const stamps = pgTable(
  "stamps",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    fragranceId: uuid("fragrance_id")
      .notNull()
      .references(() => fragrances.id, { onDelete: "restrict" }),
    status: stampStatus("status").default("draft").notNull(),
    design: jsonb("design").$type<StampDesign>().notNull(),
    pictureImageId: uuid("picture_image_id")
      .notNull()
      .unique()
      .references(() => images.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => sql`now()`)
      .notNull(),
  },
  (table) => [
    index("stamps_user_id_status_idx").on(table.userId, table.status),
    index("stamps_fragrance_id_idx").on(table.fragranceId),
    uniqueIndex("stamps_photo_image_id_unique").on(getPhotoImageId(table.design)),
  ],
);
