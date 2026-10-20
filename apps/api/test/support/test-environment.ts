const DEFAULT_TEST_DATABASE_URL = "postgresql://scend:scend_local@127.0.0.1:5432/scend_test";

export const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL ?? DEFAULT_TEST_DATABASE_URL;

export const WEB_ORIGIN = "http://localhost:3000";

export const TEST_ENVIRONMENT = {
  DATABASE_URL: TEST_DATABASE_URL,
  WEB_ORIGIN,
  BETTER_AUTH_URL: "http://localhost:3001",
  BETTER_AUTH_SECRET: "e2e-test-only-secret-never-used-for-real-sessions",
  PHOTOROOM_API_KEY: "e2e-test-only-key-never-sent-to-photoroom",
  R2_ENDPOINT: "https://storage.test",
  R2_BUCKET: "e2e-test-only-bucket",
  R2_ACCESS_KEY_ID: "e2e-test-only-access-key-id",
  R2_SECRET_ACCESS_KEY: "e2e-test-only-secret-access-key",
};
