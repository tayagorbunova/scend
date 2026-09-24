import { defineConfig } from "drizzle-kit";
import { getDatabaseUrl } from "./src/db/database-config.ts";
import { loadEnv } from "./src/load-env.ts";

loadEnv();

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema/index.ts",
  out: "./drizzle",
  dbCredentials: {
    url: getDatabaseUrl(),
  },
});
