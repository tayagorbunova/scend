import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },

  test: {
    root: "./",
    include: ["**/*.e2e-spec.ts"],
    env: {
      DATABASE_URL: "postgresql://scend:scend_local@127.0.0.1:5432/scend_test",
      WEB_ORIGIN: "http://localhost:3000",
      BETTER_AUTH_URL: "http://localhost:3001",
      BETTER_AUTH_SECRET: "e2e-test-only-secret-never-used-for-real-sessions",
    },
  },
});
