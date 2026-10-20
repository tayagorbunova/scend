import { HttpStatus, Injectable } from "@nestjs/common";
import type { AddPerfumeRequest, Perfume } from "@scend/contracts";
import { and, asc, desc, eq, inArray, isNull, like, or, sql } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import type { SessionUser } from "../auth/index.ts";
import { DatabaseService, type DatabaseTransaction } from "../database/index.ts";
import { ApiException } from "../errors/index.ts";
import { brands, perfumes } from "./catalog.schema.ts";
import { toBrandValues, toPerfumeValues } from "./catalog-values.ts";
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

type BrandValues = ReturnType<typeof toBrandValues>;

type PerfumeIdentity = {
  normalizedBrandName: string;
  normalizedName: string;
  concentration: Perfume["concentration"];
};

type AddedPerfume = {
  outcome: "added" | "existing";
  perfume: Perfume;
};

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

  private async findIdentical(
    tx: DatabaseTransaction,
    userId: SessionUser["id"],
    identity: PerfumeIdentity,
  ) {
    const [row] = await tx
      .select(perfumeFields)
      .from(perfumes)
      .innerJoin(brands, eq(brands.id, perfumes.brandId))
      .where(
        and(
          isSharedOrOwnedBy(perfumes.ownerId, userId),
          eq(brands.normalizedName, identity.normalizedBrandName),
          eq(perfumes.normalizedName, identity.normalizedName),
          eq(perfumes.concentration, identity.concentration),
        ),
      )
      .orderBy(sql`${perfumes.ownerId} nulls first`)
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

  async addPerfume(userId: SessionUser["id"], request: AddPerfumeRequest): Promise<AddedPerfume> {
    const brandValues = toBrandValues(userId, request.brandName);
    const identity: PerfumeIdentity = {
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

    return this.database.db.transaction(async (tx): Promise<AddedPerfume> => {
      const existing = await this.findIdentical(tx, userId, identity);

      if (existing) {
        return { outcome: "existing", perfume: toPerfume(existing) };
      }

      const brand = await this.findOrAddBrand(tx, userId, brandValues);

      const [added] = await tx
        .insert(perfumes)
        .values(toPerfumeValues(userId, brand, request))
        .onConflictDoNothing()
        .returning({ id: perfumes.id });

      const perfume = await this.findIdentical(tx, userId, identity);

      if (!perfume) {
        throw new Error(`The perfume ${request.name} was neither found nor added`);
      }

      return { outcome: added ? "added" : "existing", perfume: toPerfume(perfume) };
    });
  }

  async isUsablePerfume(userId: SessionUser["id"], perfumeId: Perfume["id"]) {
    const usablePerfumes = await this.database.db.$count(
      perfumes,
      and(eq(perfumes.id, perfumeId), isSharedOrOwnedBy(perfumes.ownerId, userId)),
    );

    return usablePerfumes > 0;
  }

  async findPerfumesById(
    tx: DatabaseTransaction,
    userId: SessionUser["id"],
    perfumeIds: Perfume["id"][],
  ) {
    const rows = await tx
      .select(perfumeFields)
      .from(perfumes)
      .innerJoin(brands, eq(brands.id, perfumes.brandId))
      .where(and(inArray(perfumes.id, perfumeIds), isSharedOrOwnedBy(perfumes.ownerId, userId)));

    return new Map(rows.map((row) => [row.id, toPerfume(row)]));
  }
}
