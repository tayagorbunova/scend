import { z } from "zod";

// createdAt travels as Postgres text so its microseconds survive; a JS Date would round them away.
const cursorSchema = z.object({
  wornOn: z.iso.date(),
  createdAt: z.string().min(1).max(64),
  id: z.uuid(),
});

export type WearCursor = z.infer<typeof cursorSchema>;

export function encodeWearCursor(cursor: WearCursor) {
  return Buffer.from(JSON.stringify(cursor)).toString("base64url");
}

export function decodeWearCursor(value: string): WearCursor | null {
  try {
    const result = cursorSchema.safeParse(
      JSON.parse(Buffer.from(value, "base64url").toString("utf8")),
    );

    return result.success ? result.data : null;
  } catch {
    return null;
  }
}
