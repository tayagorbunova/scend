import { z } from "zod";

export const PASSWORD_LENGTH = { min: 8, max: 128 } as const;

const sessionUserSchema = z.object({
  id: z.uuid(),
  name: z.string(),
});

export const sessionSchema = z.object({
  user: sessionUserSchema,
});

export type Session = z.infer<typeof sessionSchema>;
