import type { NestExpressApplication } from "@nestjs/platform-express";
import type { AddPrivateFragranceRequest, Fragrance } from "@scend/contracts";
import { and, eq, isNull } from "drizzle-orm";
import type { SessionUser } from "../src/auth/auth.types.ts";
import { DatabaseService } from "../src/db/database.service.ts";
import { brands, fragrances } from "../src/db/schema/index.ts";
import { buildSearchText } from "../src/fragrances/build-search-text.ts";
import { normalizeSearchText } from "../src/fragrances/normalize-search-text.ts";
import type { TestUser } from "./test-users.ts";

type OwnerId = SessionUser["id"] | null;

function ownedBy(ownerId: OwnerId, column: typeof brands.ownerId | typeof fragrances.ownerId) {
  if (ownerId === null) {
    return isNull(column);
  }

  return eq(column, ownerId);
}

async function insertFragrance(
  app: NestExpressApplication,
  ownerId: OwnerId,
  fragrance: AddPrivateFragranceRequest,
): Promise<Fragrance> {
  const db = app.get(DatabaseService).db;
  const normalizedBrandName = normalizeSearchText(fragrance.brandName);
  const normalizedName = normalizeSearchText(fragrance.name);

  await db
    .insert(brands)
    .values({ ownerId, name: fragrance.brandName, normalizedName: normalizedBrandName })
    .onConflictDoNothing();

  const [brand] = await db
    .select()
    .from(brands)
    .where(and(ownedBy(ownerId, brands.ownerId), eq(brands.normalizedName, normalizedBrandName)));

  await db
    .insert(fragrances)
    .values({
      ownerId,
      brandId: brand.id,
      name: fragrance.name,
      normalizedName,
      concentration: fragrance.concentration,
      searchText: buildSearchText(fragrance),
    })
    .onConflictDoNothing();

  const [row] = await db
    .select()
    .from(fragrances)
    .where(
      and(
        ownedBy(ownerId, fragrances.ownerId),
        eq(fragrances.brandId, brand.id),
        eq(fragrances.normalizedName, normalizedName),
        eq(fragrances.concentration, fragrance.concentration),
      ),
    );

  return {
    id: row.id,
    name: row.name,
    concentration: row.concentration,
    brand: { id: brand.id, name: brand.name },
    isPrivate: ownerId !== null,
  };
}

export function ensureSharedFragrance(
  app: NestExpressApplication,
  fragrance: AddPrivateFragranceRequest,
) {
  return insertFragrance(app, null, fragrance);
}

export function createPrivateFragrance(
  app: NestExpressApplication,
  user: TestUser,
  fragrance: AddPrivateFragranceRequest,
) {
  return insertFragrance(app, user.id, fragrance);
}
