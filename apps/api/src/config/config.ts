import { z } from "zod";

const DEFAULT_PORT = 3001;

export const CONFIG = Symbol("config");

const databaseUrlSchema = z
  .url({ protocol: /^postgres(ql)?$/, hostname: /.+/, abort: true })
  .refine((url) => new URL(url).pathname.length > 1, "must include a database name");

const configSchema = z
  .object({
    PORT: z.coerce.number().int().min(1).max(65_535).default(DEFAULT_PORT),
    DATABASE_URL: databaseUrlSchema,
  })
  .transform((environment) => ({
    port: environment.PORT,
    database: {
      url: environment.DATABASE_URL,
    },
  }));

export type Config = z.output<typeof configSchema>;

export function parseConfig(environment: NodeJS.ProcessEnv): Config {
  const result = configSchema.safeParse(environment);

  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  }

  return result.data;
}
