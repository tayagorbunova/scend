import { BadRequestException, Injectable } from "@nestjs/common";
import type { AddPrivateFragranceRequest, Fragrance } from "@scend/contracts";
import { and, asc, desc, eq, isNull, like, or, sql } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import type { SessionUser } from "../auth/auth.types.ts";
import { DatabaseService } from "../db/database.service.ts";
import { brands, fragrances } from "../db/schema/index.ts";
import { buildSearchText } from "./build-search-text.ts";
import { normalizeSearchText } from "./normalize-search-text.ts";
import { straightenApostrophes } from "./straighten-apostrophes.ts";

const MAX_SEARCH_RESULTS = 10;
const FUZZY_MATCH_THRESHOLD = 0.5;

const fragranceFields = {
  id: fragrances.id,
  name: fragrances.name,
  concentration: fragrances.concentration,
  ownerId: fragrances.ownerId,
  brand: {
    id: brands.id,
    name: brands.name,
  },
};

type BrandRow = typeof brands.$inferSelect;
type FragranceRow = typeof fragrances.$inferSelect;
type DatabaseTransaction = Parameters<Parameters<DatabaseService["db"]["transaction"]>[0]>[0];

type FragranceFields = Omit<Fragrance, "isPrivate"> & Pick<FragranceRow, "ownerId">;

type FragranceIdentity = {
  normalizedBrandName: BrandRow["normalizedName"];
  normalizedName: FragranceRow["normalizedName"];
  concentration: FragranceRow["concentration"];
};

type AddedFragrance = {
  outcome: "added" | "existing";
  fragrance: Fragrance;
};

function isSharedOrOwnedBy(ownerId: PgColumn, userId: SessionUser["id"]) {
  return or(isNull(ownerId), eq(ownerId, userId));
}

function toFragrance(row: FragranceFields): Fragrance {
  return {
    id: row.id,
    name: row.name,
    concentration: row.concentration,
    brand: row.brand,
    isPrivate: row.ownerId !== null,
  };
}

@Injectable()
export class FragrancesService {
  constructor(private readonly database: DatabaseService) {}

  private findExactMatches(userId: SessionUser["id"], normalizedQuery: string) {
    const wordConditions = normalizedQuery
      .split(" ")
      .map((word) => like(fragrances.searchText, `%${word}%`));

    return this.database.db
      .select(fragranceFields)
      .from(fragrances)
      .innerJoin(brands, eq(brands.id, fragrances.brandId))
      .where(and(isSharedOrOwnedBy(fragrances.ownerId, userId), ...wordConditions))
      .orderBy(
        desc(sql`similarity(${fragrances.searchText}, ${normalizedQuery})`),
        asc(fragrances.name),
      )
      .limit(MAX_SEARCH_RESULTS);
  }

  private findSimilarMatches(userId: SessionUser["id"], normalizedQuery: string) {
    return this.database.db.transaction(async (tx) => {
      await tx.execute(
        sql`select set_config('pg_trgm.word_similarity_threshold', ${String(FUZZY_MATCH_THRESHOLD)}, true)`,
      );

      return tx
        .select(fragranceFields)
        .from(fragrances)
        .innerJoin(brands, eq(brands.id, fragrances.brandId))
        .where(
          and(
            isSharedOrOwnedBy(fragrances.ownerId, userId),
            sql`${normalizedQuery} <% ${fragrances.searchText}`,
          ),
        )
        .orderBy(
          desc(sql`word_similarity(${normalizedQuery}, ${fragrances.searchText})`),
          asc(fragrances.name),
        )
        .limit(MAX_SEARCH_RESULTS);
    });
  }

  private async findIdentical(
    tx: DatabaseTransaction,
    userId: SessionUser["id"],
    identity: FragranceIdentity,
  ) {
    const [row] = await tx
      .select(fragranceFields)
      .from(fragrances)
      .innerJoin(brands, eq(brands.id, fragrances.brandId))
      .where(
        and(
          isSharedOrOwnedBy(fragrances.ownerId, userId),
          eq(brands.normalizedName, identity.normalizedBrandName),
          eq(fragrances.normalizedName, identity.normalizedName),
          eq(fragrances.concentration, identity.concentration),
        ),
      )
      .orderBy(sql`${fragrances.ownerId} nulls first`)
      .limit(1);

    return row;
  }

  private async findBrand(
    tx: DatabaseTransaction,
    userId: SessionUser["id"],
    normalizedName: BrandRow["normalizedName"],
  ) {
    const [brand] = await tx
      .select()
      .from(brands)
      .where(
        and(isSharedOrOwnedBy(brands.ownerId, userId), eq(brands.normalizedName, normalizedName)),
      )
      .orderBy(sql`${brands.ownerId} nulls first`)
      .limit(1);

    return brand;
  }

  private async findOrAddBrand(
    tx: DatabaseTransaction,
    userId: SessionUser["id"],
    name: BrandRow["name"],
    normalizedName: BrandRow["normalizedName"],
  ) {
    const existing = await this.findBrand(tx, userId, normalizedName);

    if (existing) {
      return existing;
    }

    await tx.insert(brands).values({ ownerId: userId, name, normalizedName }).onConflictDoNothing();

    const added = await this.findBrand(tx, userId, normalizedName);

    if (!added) {
      throw new Error(`The brand ${name} was neither found nor added`);
    }

    return added;
  }

  async searchFragrances(userId: SessionUser["id"], query: string): Promise<Fragrance[]> {
    const normalizedQuery = normalizeSearchText(query);

    if (normalizedQuery === "") {
      return [];
    }

    const exactMatches = await this.findExactMatches(userId, normalizedQuery);

    if (exactMatches.length > 0) {
      return exactMatches.map(toFragrance);
    }

    const similarMatches = await this.findSimilarMatches(userId, normalizedQuery);

    return similarMatches.map(toFragrance);
  }

  async addPrivateFragrance(
    userId: SessionUser["id"],
    request: AddPrivateFragranceRequest,
  ): Promise<AddedFragrance> {
    const brandName = straightenApostrophes(request.brandName);
    const name = straightenApostrophes(request.name);

    const identity: FragranceIdentity = {
      normalizedBrandName: normalizeSearchText(brandName),
      normalizedName: normalizeSearchText(name),
      concentration: request.concentration,
    };

    if (identity.normalizedBrandName === "" || identity.normalizedName === "") {
      throw new BadRequestException("Brand and name need at least one letter or number");
    }

    return this.database.db.transaction(async (tx): Promise<AddedFragrance> => {
      const existing = await this.findIdentical(tx, userId, identity);

      if (existing) {
        return { outcome: "existing", fragrance: toFragrance(existing) };
      }

      const brand = await this.findOrAddBrand(tx, userId, brandName, identity.normalizedBrandName);

      const [added] = await tx
        .insert(fragrances)
        .values({
          ownerId: userId,
          brandId: brand.id,
          name,
          normalizedName: identity.normalizedName,
          concentration: identity.concentration,
          searchText: buildSearchText({
            brandName: brand.name,
            name,
            concentration: identity.concentration,
          }),
        })
        .onConflictDoNothing()
        .returning({ id: fragrances.id });

      const fragrance = await this.findIdentical(tx, userId, identity);

      if (!fragrance) {
        throw new Error(`The perfume ${name} was neither found nor added`);
      }

      return { outcome: added ? "added" : "existing", fragrance: toFragrance(fragrance) };
    });
  }
}
