import { z } from "zod";

export function uniqueList<T extends z.ZodType>(item: T, error: string) {
  return z.array(item).refine((values) => new Set(values).size === values.length, { error });
}
