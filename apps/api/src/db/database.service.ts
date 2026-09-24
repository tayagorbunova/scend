import { Injectable, Logger } from "@nestjs/common";
import type { OnApplicationShutdown, OnModuleInit } from "@nestjs/common";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { getDatabaseUrl } from "./database-config.ts";
import * as schema from "./schema/index.ts";

const DATABASE_POOL_SIZE = 10;
const DATABASE_CONNECTION_TIMEOUT_MS = 5_000;

@Injectable()
export class DatabaseService implements OnModuleInit, OnApplicationShutdown {
  private readonly logger = new Logger(DatabaseService.name);

  private readonly pool = new Pool({
    connectionString: getDatabaseUrl(),
    max: DATABASE_POOL_SIZE,
    connectionTimeoutMillis: DATABASE_CONNECTION_TIMEOUT_MS,
  });

  readonly db = drizzle({
    client: this.pool,
    schema,
  });

  constructor() {
    this.pool.on("error", (error) => {
      this.logger.error("An idle PostgreSQL connection failed", error.stack);
    });
  }

  async onModuleInit() {
    try {
      await this.pool.query("SELECT 1");
    } catch (error) {
      await this.pool.end();

      throw new Error(
        "Cannot connect to PostgreSQL. Check DATABASE_URL and database availability.",
        { cause: error },
      );
    }
  }

  async onApplicationShutdown() {
    await this.pool.end();
  }
}
