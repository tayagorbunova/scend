import { z } from "zod";

const sessionUserSchema = z.object({
  id: z.uuid(),
  name: z.string(),
});

export const sessionSchema = z.object({
  user: sessionUserSchema,
});

export type Session = z.infer<typeof sessionSchema>;
