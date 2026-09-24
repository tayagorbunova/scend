import { Injectable, Logger } from "@nestjs/common";
import type { OnApplicationShutdown, OnModuleInit } from "@nestjs/common";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { getDatabaseUrl } from "./database-config.js";
import { brands } from "./brand-schema.js";
import { fragrances } from "./fragrance-schema.js";
import { users } from "./user-schema.js";
import { sessions } from "./session-schema.js";
import { accounts } from "./account-schema.js";
import { verifications } from "./verification-schema.js";
import { stamps } from "./stamp-schema.js";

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
    schema: { brands, fragrances, users, sessions, accounts, verifications, stamps },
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
