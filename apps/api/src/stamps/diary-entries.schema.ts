import { sql } from "drizzle-orm";
import { index, integer, pgTable, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { images } from "../images/images.schema.ts";
import { stamps } from "./stamps.schema.ts";

export const DIARY_PHOTO_IMAGE_ID_UNIQUE = "diary_entry_photos_image_id_unique";

export const diaryEntries = pgTable(
  "diary_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    stampId: uuid("stamp_id")
      .notNull()
      .references(() => stamps.id, { onDelete: "restrict" }),
    text: text("text").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => sql`now()`),
  },
  (table) => [index("diary_entries_stamp_id_created_at_idx").on(table.stampId, table.createdAt)],
);

export const diaryEntryPhotos = pgTable(
  "diary_entry_photos",
  {
    entryId: uuid("entry_id")
      .notNull()
      .references(() => diaryEntries.id, { onDelete: "cascade" }),
    imageId: uuid("image_id")
      .notNull()
      .unique(DIARY_PHOTO_IMAGE_ID_UNIQUE)
      .references(() => images.id, { onDelete: "restrict" }),
    position: integer("position").notNull(),
  },
  (table) => [primaryKey({ columns: [table.entryId, table.position] })],
);
