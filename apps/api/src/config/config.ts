import { z } from "zod";

const DEFAULT_PORT = 3001;
const MIN_SECRET_LENGTH = 32;

export const CONFIG = Symbol("config");

const databaseUrlSchema = z
  .url({ protocol: /^postgres(ql)?$/, hostname: /.+/, abort: true })
  .refine((url) => new URL(url).pathname.length > 1, "must include a database name");

const originSchema = z
  .url({ protocol: /^https?$/, abort: true })
  .transform((value) => new URL(value))
  .refine(
    (url) => !url.username && !url.password && url.pathname === "/" && !url.search && !url.hash,
    { error: "must be an origin, without credentials, path, query or fragment", abort: true },
  )
  .transform((url) => url.origin);

const httpsOriginSchema = originSchema.refine(
  (origin) => origin.startsWith("https://"),
  "must use HTTPS",
);

const secretSchema = z
  .string()
  .refine(
    (secret) => secret.trim().length >= MIN_SECRET_LENGTH,
    `must contain at least ${MIN_SECRET_LENGTH} characters`,
  );

const configSchema = z
  .object({
    NODE_ENV: z.string().optional(),
    PORT: z.coerce.number().int().min(1).max(65_535).default(DEFAULT_PORT),
    DATABASE_URL: databaseUrlSchema,
    WEB_ORIGIN: originSchema,
    BETTER_AUTH_URL: originSchema,
    BETTER_AUTH_SECRET: secretSchema,
    PHOTOROOM_API_KEY: z.string().trim().min(1),
    R2_ENDPOINT: httpsOriginSchema,
    R2_BUCKET: z.string().trim().min(1),
    R2_ACCESS_KEY_ID: z.string().trim().min(1),
    R2_SECRET_ACCESS_KEY: z.string().trim().min(1),
  })
  .superRefine((environment, context) => {
    if (environment.NODE_ENV !== "production") {
      return;
    }

    for (const name of ["WEB_ORIGIN", "BETTER_AUTH_URL"] as const) {
      if (!environment[name].startsWith("https://")) {
        context.addIssue({ code: "custom", path: [name], message: "must use HTTPS in production" });
      }
    }
  })
  .transform((environment) => ({
    port: environment.PORT,
    webOrigin: environment.WEB_ORIGIN,
    logs: {
      json: environment.NODE_ENV === "production",
    },
    database: {
      url: environment.DATABASE_URL,
    },
    auth: {
      secret: environment.BETTER_AUTH_SECRET,
      baseUrl: environment.BETTER_AUTH_URL,
    },
    photoroom: {
      apiKey: environment.PHOTOROOM_API_KEY,
    },
    storage: {
      endpoint: environment.R2_ENDPOINT,
      bucket: environment.R2_BUCKET,
      accessKeyId: environment.R2_ACCESS_KEY_ID,
      secretAccessKey: environment.R2_SECRET_ACCESS_KEY,
    },
  }));

export type Config = z.output<typeof configSchema>;

const databaseUrlConfigSchema = z
  .object({ DATABASE_URL: databaseUrlSchema })
  .transform((environment) => environment.DATABASE_URL);

const catalogDirConfigSchema = z
  .object({
    CATALOG_DIR: z
      .string({ error: "must be the folder of your scend-catalog checkout" })
      .trim()
      .min(1),
  })
  .transform((environment) => environment.CATALOG_DIR);

function parseEnvironment<Schema extends z.ZodType>(
  schema: Schema,
  environment: NodeJS.ProcessEnv,
): z.output<Schema> {
  const result = schema.safeParse(environment);

  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`);
  }

  return result.data;
}

export function parseConfig(environment: NodeJS.ProcessEnv): Config {
  return parseEnvironment(configSchema, environment);
}

export function parseDatabaseUrl(environment: NodeJS.ProcessEnv): Config["database"]["url"] {
  return parseEnvironment(databaseUrlConfigSchema, environment);
}

export function parseCatalogDir(environment: NodeJS.ProcessEnv): string {
  return parseEnvironment(catalogDirConfigSchema, environment);
}
