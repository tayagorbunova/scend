import { Inject, Injectable, Logger } from "@nestjs/common";
import type { OnApplicationShutdown, OnModuleInit } from "@nestjs/common";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { CONFIG, type Config } from "../config/config.ts";
import type { Database } from "./database-types.ts";

const POOL_SIZE = 10;
const CONNECTION_TIMEOUT_MS = 5_000;

@Injectable()
export class DatabaseService implements OnModuleInit, OnApplicationShutdown {
  private readonly logger = new Logger(DatabaseService.name);

  private readonly pool: Pool;

  readonly db: Database;

  constructor(@Inject(CONFIG) config: Config) {
    this.pool = new Pool({
      connectionString: config.database.url,
      max: POOL_SIZE,
      connectionTimeoutMillis: CONNECTION_TIMEOUT_MS,
    });
    this.db = drizzle({ client: this.pool });

    this.pool.on("error", (error) => {
      this.logger.error("An idle PostgreSQL connection failed", error.stack);
    });
  }

  async onModuleInit() {
    try {
      await this.pool.query("SELECT 1");
    } catch (error) {
      await this.pool.end();

      throw new Error("Cannot connect to PostgreSQL. Check DATABASE_URL and that it's running.", {
        cause: error,
      });
    }
  }

  async onApplicationShutdown() {
    await this.pool.end();
  }
}
