import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.ts";
import { CONFIG, type Config } from "./config/index.ts";

const app = await NestFactory.create(AppModule);

app.enableShutdownHooks();

const config = app.get<Config>(CONFIG);

await app.listen(config.port);
