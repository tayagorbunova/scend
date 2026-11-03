import { MOODS, OCCASIONS, TEMPERATURES, TIMES_OF_DAY, WEATHER } from "@scend/contracts";
import { sql } from "drizzle-orm";
import {
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "../auth/auth.schema.ts";
import { stamps } from "./stamps.schema.ts";

export const occasion = pgEnum("occasion", OCCASIONS);
export const mood = pgEnum("mood", MOODS);
export const weather = pgEnum("weather", WEATHER);
export const temperature = pgEnum("temperature", TEMPERATURES);
export const timeOfDay = pgEnum("time_of_day", TIMES_OF_DAY);

export const wears = pgTable(
  "wears",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    wornOn: date("worn_on", { mode: "string" }).notNull(),
    occasions: occasion("occasions")
      .array()
      .notNull()
      .default(sql`'{}'`),
    moods: mood("moods")
      .array()
      .notNull()
      .default(sql`'{}'`),
    weather: weather("weather")
      .array()
      .notNull()
      .default(sql`'{}'`),
    temperatures: temperature("temperatures")
      .array()
      .notNull()
      .default(sql`'{}'`),
    timesOfDay: timeOfDay("times_of_day")
      .array()
      .notNull()
      .default(sql`'{}'`),
    note: text("note").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => sql`now()`),
  },
  (table) => [
    index("wears_user_id_worn_on_created_at_idx").on(
      table.userId,
      table.wornOn.desc(),
      table.createdAt.desc(),
      table.id.desc(),
    ),
  ],
);

export const wearStamps = pgTable(
  "wear_stamps",
  {
    wearId: uuid("wear_id")
      .notNull()
      .references(() => wears.id, { onDelete: "cascade" }),
    stampId: uuid("stamp_id")
      .notNull()
      .references(() => stamps.id, { onDelete: "restrict" }),
    position: integer("position").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.wearId, table.stampId] }),
    index("wear_stamps_stamp_id_idx").on(table.stampId),
  ],
);
