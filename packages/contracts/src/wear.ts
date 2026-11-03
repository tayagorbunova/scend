import { z } from "zod";
import {
  MOODS,
  OCCASIONS,
  TEMPERATURES,
  TIMES_OF_DAY,
  WEAR_NOTE_MAX_LENGTH,
  WEAR_STAMPS_MAX,
  WEATHER,
} from "./wear-options.ts";

function uniqueList<T extends z.ZodType>(item: T) {
  return z.array(item).refine((values) => new Set(values).size === values.length, {
    error: "Each answer can appear once",
  });
}

const answers = {
  occasions: uniqueList(z.enum(OCCASIONS)),
  moods: uniqueList(z.enum(MOODS)),
  weather: uniqueList(z.enum(WEATHER)),
  temperatures: uniqueList(z.enum(TEMPERATURES)),
  timesOfDay: uniqueList(z.enum(TIMES_OF_DAY)),
};

export const writeWearSchema = z.object({
  wornOn: z.iso.date(),
  stampIds: uniqueList(z.uuid()).min(1).max(WEAR_STAMPS_MAX),
  ...answers,
  note: z.string().trim().max(WEAR_NOTE_MAX_LENGTH),
});

export const wearSchema = z.object({
  id: z.uuid(),
  wornOn: z.iso.date(),
  stampIds: z.array(z.uuid()),
  ...answers,
  note: z.string(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const wearCursorSchema = z.string().min(1).max(200);

export const wearPageSchema = z.object({
  items: z.array(wearSchema),
  nextCursor: wearCursorSchema.nullable(),
});

export type WriteWearRequest = z.infer<typeof writeWearSchema>;

export type Wear = z.infer<typeof wearSchema>;

export type WearPage = z.infer<typeof wearPageSchema>;
