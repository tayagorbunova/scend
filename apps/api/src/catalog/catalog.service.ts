import { HttpStatus, Injectable } from "@nestjs/common";
import type { AddFragranceRequest, Fragrance } from "@scend/contracts";
import { and, asc, desc, eq, inArray, isNull, like, or, sql } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import type { SessionUser } from "../auth/session-user.ts";
import { DatabaseService } from "../database/database.service.ts";
import type { DatabaseTransaction } from "../database/database-types.ts";
import { ApiException } from "../errors/api.exception.ts";
import { brands, fragrances } from "./catalog.schema.ts";
import { toBrandValues, toFragranceValues } from "./helpers/catalog-rows.ts";
import { normalizeSearchText } from "./helpers/normalize-search-text.ts";

const MAX_SEARCH_RESULTS = 10;
const FUZZY_MATCH_THRESHOLD = 0.5;

const fragranceFields = {
  id: fragrances.id,
  name: fragrances.name,
  concentration: fragrances.concentration,
  ownerId: fragrances.ownerId,
  brand: { id: brands.id, name: brands.name },
};

type FragranceRow = Omit<Fragrance, "isPrivate"> & Pick<typeof fragrances.$inferSelect, "ownerId">;

type BrandValues = ReturnType<typeof toBrandValues>;

type FragranceIdentity = {
  normalizedBrandName: string;
  normalizedName: string;
  concentration: Fragrance["concentration"];
};

type AddedFragrance = {
  outcome: "added" | "existing";
  fragrance: Fragrance;
};

function isSharedOrOwnedBy(ownerColumn: PgColumn, userId: SessionUser["id"]) {
  return or(isNull(ownerColumn), eq(ownerColumn, userId));
}

function toFragrance({ ownerId, ...fragrance }: FragranceRow): Fragrance {
  return { ...fragrance, isPrivate: ownerId !== null };
}

@Injectable()
export class CatalogService {
  constructor(private readonly database: DatabaseService) {}

  private findExactMatches(userId: SessionUser["id"], normalizedQuery: string) {
    const everyWord = normalizedQuery
      .split(" ")
      .map((word) => like(fragrances.searchText, `%${word}%`));

    return this.database.db
      .select(fragranceFields)
      .from(fragrances)
      .innerJoin(brands, eq(brands.id, fragrances.brandId))
      .where(and(isSharedOrOwnedBy(fragrances.ownerId, userId), ...everyWord))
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
    normalizedName: string,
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
    values: BrandValues,
  ) {
    const existing = await this.findBrand(tx, userId, values.normalizedName);

    if (existing) {
      return existing;
    }

    await tx.insert(brands).values(values).onConflictDoNothing();

    const added = await this.findBrand(tx, userId, values.normalizedName);

    if (!added) {
      throw new Error(`The brand ${values.name} was neither found nor added`);
    }

    return added;
  }

  async searchFragrances(userId: SessionUser["id"], query: string) {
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

  async addFragrance(
    userId: SessionUser["id"],
    request: AddFragranceRequest,
  ): Promise<AddedFragrance> {
    const brandValues = toBrandValues(userId, request.brandName);
    const identity: FragranceIdentity = {
      normalizedBrandName: brandValues.normalizedName,
      normalizedName: normalizeSearchText(request.name),
      concentration: request.concentration,
    };

    if (identity.normalizedBrandName === "" || identity.normalizedName === "") {
      throw new ApiException(
        HttpStatus.BAD_REQUEST,
        "NEEDS_LETTER_OR_NUMBER",
        "Brand and name need at least one letter or number.",
      );
    }

    return this.database.db.transaction(async (tx): Promise<AddedFragrance> => {
      const existing = await this.findIdentical(tx, userId, identity);

      if (existing) {
        return { outcome: "existing", fragrance: toFragrance(existing) };
      }

      const brand = await this.findOrAddBrand(tx, userId, brandValues);

      const [added] = await tx
        .insert(fragrances)
        .values(toFragranceValues(userId, brand, request))
        .onConflictDoNothing()
        .returning({ id: fragrances.id });

      const fragrance = await this.findIdentical(tx, userId, identity);

      if (!fragrance) {
        throw new Error(`The fragrance ${request.name} was neither found nor added`);
      }

      return { outcome: added ? "added" : "existing", fragrance: toFragrance(fragrance) };
    });
  }

  async isUsableFragrance(userId: SessionUser["id"], fragranceId: Fragrance["id"]) {
    const usableFragrances = await this.database.db.$count(
      fragrances,
      and(eq(fragrances.id, fragranceId), isSharedOrOwnedBy(fragrances.ownerId, userId)),
    );

    return usableFragrances > 0;
  }

  async findFragrancesById(
    tx: DatabaseTransaction,
    userId: SessionUser["id"],
    fragranceIds: Fragrance["id"][],
  ) {
    const rows = await tx
      .select(fragranceFields)
      .from(fragrances)
      .innerJoin(brands, eq(brands.id, fragrances.brandId))
      .where(
        and(inArray(fragrances.id, fragranceIds), isSharedOrOwnedBy(fragrances.ownerId, userId)),
      );

    return new Map(rows.map((row) => [row.id, toFragrance(row)]));
  }
}
