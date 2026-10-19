import { Injectable } from "@nestjs/common";
import type { Perfume } from "@scend/contracts";
import { and, asc, desc, eq, isNull, like, or, sql } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import type { SessionUser } from "../auth/index.ts";
import { DatabaseService } from "../database/index.ts";
import { brands, perfumes } from "./catalog.schema.ts";
import { normalizeSearchText } from "./normalize-search-text.ts";

const MAX_SEARCH_RESULTS = 10;
const FUZZY_MATCH_THRESHOLD = 0.5;

const perfumeFields = {
  id: perfumes.id,
  name: perfumes.name,
  concentration: perfumes.concentration,
  ownerId: perfumes.ownerId,
  brand: { id: brands.id, name: brands.name },
};

type PerfumeRow = Omit<Perfume, "isPrivate"> & Pick<typeof perfumes.$inferSelect, "ownerId">;

function isSharedOrOwnedBy(ownerColumn: PgColumn, userId: SessionUser["id"]) {
  return or(isNull(ownerColumn), eq(ownerColumn, userId));
}

function toPerfume({ ownerId, ...perfume }: PerfumeRow): Perfume {
  return { ...perfume, isPrivate: ownerId !== null };
}

@Injectable()
export class CatalogService {
  constructor(private readonly database: DatabaseService) {}

  private findExactMatches(userId: SessionUser["id"], normalizedQuery: string) {
    const everyWord = normalizedQuery
      .split(" ")
      .map((word) => like(perfumes.searchText, `%${word}%`));

    return this.database.db
      .select(perfumeFields)
      .from(perfumes)
      .innerJoin(brands, eq(brands.id, perfumes.brandId))
      .where(and(isSharedOrOwnedBy(perfumes.ownerId, userId), ...everyWord))
      .orderBy(
        desc(sql`similarity(${perfumes.searchText}, ${normalizedQuery})`),
        asc(perfumes.name),
      )
      .limit(MAX_SEARCH_RESULTS);
  }

  private findSimilarMatches(userId: SessionUser["id"], normalizedQuery: string) {
    return this.database.db.transaction(async (tx) => {
      await tx.execute(
        sql`select set_config('pg_trgm.word_similarity_threshold', ${String(FUZZY_MATCH_THRESHOLD)}, true)`,
      );

      return tx
        .select(perfumeFields)
        .from(perfumes)
        .innerJoin(brands, eq(brands.id, perfumes.brandId))
        .where(
          and(
            isSharedOrOwnedBy(perfumes.ownerId, userId),
            sql`${normalizedQuery} <% ${perfumes.searchText}`,
          ),
        )
        .orderBy(
          desc(sql`word_similarity(${normalizedQuery}, ${perfumes.searchText})`),
          asc(perfumes.name),
        )
        .limit(MAX_SEARCH_RESULTS);
    });
  }

  async searchPerfumes(userId: SessionUser["id"], query: string) {
    const normalizedQuery = normalizeSearchText(query);

    if (normalizedQuery === "") {
      return [];
    }

    const exactMatches = await this.findExactMatches(userId, normalizedQuery);

    if (exactMatches.length > 0) {
      return exactMatches.map(toPerfume);
    }

    const similarMatches = await this.findSimilarMatches(userId, normalizedQuery);

    return similarMatches.map(toPerfume);
  }
}
