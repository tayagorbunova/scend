const TEST_DATABASE_NAME = "scend_test";

export function assertTestDatabase(databaseUrl: string) {
  const databaseName = new URL(databaseUrl).pathname.slice(1);

  if (databaseName !== TEST_DATABASE_NAME) {
    throw new Error(
      `E2E tests only run against the "${TEST_DATABASE_NAME}" database, not "${databaseName}". Check TEST_DATABASE_URL.`,
    );
  }
}
