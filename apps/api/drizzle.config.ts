import { defineConfig } from "drizzle-kit";
import { parseDatabaseUrl } from "./src/config/standalone.ts";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/**/*.schema.ts",
  out: "./drizzle",
  dbCredentials: {
    get url() {
      return parseDatabaseUrl(process.env);
    },
  },
});
