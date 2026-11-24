import { ConsoleLogger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { AppModule } from "./app.module.ts";
import { CONFIG, type Config } from "./config/config.ts";
import { APP_OPTIONS, configureApp } from "./configure-app.ts";

const KEEP_ALIVE_TIMEOUT_MS = 65_000;
const HEADERS_TIMEOUT_MS = 66_000;

const app = await NestFactory.create<NestExpressApplication>(AppModule, {
  ...APP_OPTIONS,
  bufferLogs: true,
});

const config = app.get<Config>(CONFIG);

app.useLogger(new ConsoleLogger({ json: config.logs.json }));

app.enableShutdownHooks();

const server = app.getHttpServer();
server.keepAliveTimeout = KEEP_ALIVE_TIMEOUT_MS;
server.headersTimeout = HEADERS_TIMEOUT_MS;

configureApp(app);

await app.listen(config.port);
