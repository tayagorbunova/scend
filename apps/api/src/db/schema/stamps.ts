import { sql } from "drizzle-orm";
import { index, jsonb, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { STAMP_STATUSES, type StampDesign } from "@scend/contracts";
import { users } from "./users.ts";
import { fragrances } from "./fragrances.ts";

export const stampStatus = pgEnum("stamp_status", STAMP_STATUSES);

export const stamps = pgTable(
  "stamps",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    fragranceId: uuid("fragrance_id").references(() => fragrances.id, {
      onDelete: "restrict",
    }),
    status: stampStatus("status").default("draft").notNull(),
    design: jsonb("design").$type<StampDesign>().notNull(),
    imageUrl: text("image_url"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => sql`now()`)
      .notNull(),
  },
  (table) => [
    index("stamps_user_id_status_idx").on(table.userId, table.status),
    index("stamps_fragrance_id_idx").on(table.fragranceId),
  ],
);
