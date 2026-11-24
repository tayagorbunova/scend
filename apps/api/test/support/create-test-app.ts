import type { NestExpressApplication } from "@nestjs/platform-express";
import { Test } from "@nestjs/testing";
import { AppModule } from "../../src/app.module.ts";
import { BackgroundRemover } from "../../src/background-removal/background-remover.ts";
import { APP_OPTIONS, configureApp } from "../../src/configure-app.ts";
import { StorageService } from "../../src/storage/storage.service.ts";
import { FakeBackgroundRemover } from "./fake-background-remover.ts";
import { FakeStorage } from "./fake-storage.ts";

type TestProviders = {
  storage?: FakeStorage;
  backgroundRemover?: FakeBackgroundRemover;
};

export async function createTestApp({
  storage = new FakeStorage(),
  backgroundRemover = new FakeBackgroundRemover(),
}: TestProviders = {}) {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(StorageService)
    .useValue(storage)
    .overrideProvider(BackgroundRemover)
    .useValue(backgroundRemover)
    .compile();
  const app = moduleRef.createNestApplication<NestExpressApplication>(APP_OPTIONS);

  configureApp(app);
  await app.listen(0, "127.0.0.1");

  return app;
}
