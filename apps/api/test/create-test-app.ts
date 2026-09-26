import type { NestExpressApplication } from "@nestjs/platform-express";
import { Test } from "@nestjs/testing";
import { AppModule } from "../src/app.module.ts";
import { configureApp } from "../src/configure-app.ts";
import { getDatabaseUrl } from "../src/db/database-config.ts";
import { StorageService } from "../src/storage/storage.service.ts";
import { FakeStorage } from "./fake-storage.ts";

const TEST_DATABASE_NAME = "scend_test";

function assertTestDatabase() {
  const databaseName = new URL(getDatabaseUrl()).pathname.slice(1);

  if (databaseName !== TEST_DATABASE_NAME) {
    throw new Error(
      `E2E tests must use the "${TEST_DATABASE_NAME}" database, not "${databaseName}"`,
    );
  }
}

export async function createTestApp(storage = new FakeStorage()) {
  assertTestDatabase();

  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(StorageService)
    .useValue(storage)
    .compile();
  const app = moduleRef.createNestApplication<NestExpressApplication>({ bodyParser: false });

  configureApp(app);
  await app.init();

  return app;
}
