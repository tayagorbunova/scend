import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { AppModule } from "./app.module.ts";
import { CONFIG, type Config } from "./config/config.ts";
import { APP_OPTIONS, configureApp } from "./configure-app.ts";

const app = await NestFactory.create<NestExpressApplication>(AppModule, APP_OPTIONS);

app.enableShutdownHooks();

configureApp(app);

const config = app.get<Config>(CONFIG);

await app.listen(config.port);
