import { Global, Module } from "@nestjs/common";
import { CONFIG, parseConfig } from "./config.ts";

@Global()
@Module({
  providers: [{ provide: CONFIG, useFactory: () => parseConfig(process.env) }],
  exports: [CONFIG],
})
export class ConfigModule {}
