import { defineConfig } from "drizzle-kit";
import { parseDatabaseUrl } from "./src/config/index.ts";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/**/*.schema.ts",
  out: "./drizzle",
  dbCredentials: {
    // A getter so knip can load this file to find the schema without the environment.
    get url() {
      return parseDatabaseUrl(process.env);
    },
  },
});
