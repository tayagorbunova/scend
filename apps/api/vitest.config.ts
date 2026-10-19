import { defineConfig } from "vitest/config";
import { TEST_ENVIRONMENT } from "./test/support/test-environment.ts";

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "unit",
          include: ["**/*.spec.ts"],
        },
      },
      {
        test: {
          name: "e2e",
          include: ["test/**/*.e2e-spec.ts"],
          globalSetup: ["test/support/reset-test-database.ts"],
          env: TEST_ENVIRONMENT,
        },
      },
    ],
  },
});
