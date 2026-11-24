import { Module } from "@nestjs/common";
import { TerminusModule } from "@nestjs/terminus";
import { DatabaseModule } from "../database/database.module.ts";
import { HealthController } from "./health.controller.ts";

const GRACEFUL_SHUTDOWN_MS = 2_000;

@Module({
  imports: [
    TerminusModule.forRoot({ gracefulShutdownTimeoutMs: GRACEFUL_SHUTDOWN_MS }),
    DatabaseModule,
  ],
  controllers: [HealthController],
})
export class HealthModule {}
