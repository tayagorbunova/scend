import { loadSeedBrands } from "../helpers/load-seed-brands.ts";

const seedBrands = await loadSeedBrands();
const fragranceCount = seedBrands.reduce((count, brand) => count + brand.fragrances.length, 0);

console.log(`${fragranceCount} fragrances from ${seedBrands.length} brands pass the seed checks.`);
