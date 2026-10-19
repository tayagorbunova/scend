import { fileURLToPath } from "node:url";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client } from "pg";
import { assertTestDatabase } from "./assert-test-database.ts";
import { TEST_DATABASE_URL } from "./test-environment.ts";

const MIGRATIONS_FOLDER = fileURLToPath(new URL("../../drizzle", import.meta.url));

async function withClient(connectionString: string, work: (client: Client) => Promise<void>) {
  const client = new Client({ connectionString });

  await client.connect();

  try {
    await work(client);
  } finally {
    await client.end();
  }
}

async function createTestDatabaseIfMissing() {
  const testDatabaseUrl = new URL(TEST_DATABASE_URL);
  const databaseName = testDatabaseUrl.pathname.slice(1);
  const serverUrl = new URL("/postgres", testDatabaseUrl);

  await withClient(serverUrl.href, async (client) => {
    const result = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [
      databaseName,
    ]);

    if (result.rowCount === 0) {
      await client.query(`CREATE DATABASE "${databaseName}"`);
    }
  });
}

export default async function resetTestDatabase() {
  assertTestDatabase(TEST_DATABASE_URL);

  await createTestDatabaseIfMissing();

  await withClient(TEST_DATABASE_URL, async (client) => {
    await client.query("DROP SCHEMA IF EXISTS drizzle CASCADE");
    await client.query("DROP SCHEMA public CASCADE");
    await client.query("CREATE SCHEMA public");

    await migrate(drizzle({ client }), { migrationsFolder: MIGRATIONS_FOLDER });
  });
}
