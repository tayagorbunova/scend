import { defineConfig } from "vitest/config";
import { TEST_ENVIRONMENT } from "./test/support/test-environment.ts";

const RESET_TEST_DATABASE = "test/support/reset-test-database.ts";
const SEED_TEST = "test/catalog/seed-catalog.e2e-spec.ts";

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
          exclude: [SEED_TEST],
          globalSetup: [RESET_TEST_DATABASE],
          env: TEST_ENVIRONMENT,
        },
      },
      {
        test: {
          name: "seed",
          include: [SEED_TEST],
          globalSetup: [RESET_TEST_DATABASE],
          env: TEST_ENVIRONMENT,
          sequence: { groupOrder: 1 },
        },
      },
    ],
  },
});
