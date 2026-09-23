import { defineConfig } from "drizzle-kit";
import { getDatabaseUrl, loadDatabaseEnv } from "./src/db/database-config.ts";

loadDatabaseEnv();

export default defineConfig({
  dialect: "postgresql",
  schema: ["./src/db/schema.ts", "./src/db/auth-schema.ts"],
  out: "./drizzle",
  dbCredentials: {
    url: getDatabaseUrl(),
  },
});
