import { sql } from "drizzle-orm";
import { check, index, integer, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { users } from "../auth/auth.schema.ts";

export const imageKind = pgEnum("image_kind", ["photo", "stamp_picture", "diary_photo"]);

export const images = pgTable(
  "images",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    kind: imageKind("kind").notNull(),
    storageKey: text("storage_key").notNull().unique(),
    thumbnailStorageKey: text("thumbnail_storage_key").unique(),
    width: integer("width"),
    height: integer("height"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check(
      "images_thumbnail_storage_key_matches_kind",
      sql`(${table.kind} = 'stamp_picture') = (${table.thumbnailStorageKey} is not null)`,
    ),
    check(
      "images_size_matches_kind",
      sql`(${table.kind} = 'diary_photo') = (${table.width} is not null) and (${table.kind} = 'diary_photo') = (${table.height} is not null)`,
    ),
  ],
);

export const cutoutUsage = pgTable(
  "cutout_usage",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("cutout_usage_user_id_created_at_idx").on(table.userId, table.createdAt)],
);
