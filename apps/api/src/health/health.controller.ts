import { Controller, Get } from "@nestjs/common";
import { HealthCheck, HealthCheckService, HealthIndicatorService } from "@nestjs/terminus";
import { sql } from "drizzle-orm";
import { Public } from "../auth/public.decorator.ts";
import { DatabaseService } from "../database/database.service.ts";

const DATABASE_TIMEOUT = "1s";

@Public()
@Controller()
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly indicators: HealthIndicatorService,
    private readonly database: DatabaseService,
  ) {}

  @Get("health")
  live() {
    return { status: "ok" };
  }

  @Get("ready")
  @HealthCheck()
  ready() {
    return this.health.check([() => this.checkDatabase()]);
  }

  private checkDatabase() {
    return this.indicators
      .check("database")
      .attempt(async () => {
        await this.database.db.execute(sql`SELECT 1`);
      })
      .withTimeout(DATABASE_TIMEOUT);
  }
}
