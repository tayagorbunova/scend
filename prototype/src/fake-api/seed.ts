import { clearDatabase, hasDatabase, saveImage, writeDatabase, type FakeDatabase } from "./database";
import { forgetAllImageUrls } from "./image-urls";
import seed from "./seed/seed.json";

const SEED_IMAGE_URLS = import.meta.glob<string>("./seed/images/*.{webp,png,jpg}", {
  eager: true,
  query: "?url",
  import: "default",
});

let seeding: Promise<void> | null = null;

function getImageId(path: string) {
  const fileName = path.split("/").pop() ?? path;

  return fileName.replace(/\.[^.]+$/, "");
}

async function seedIfEmpty() {
  if (await hasDatabase()) {
    return;
  }

  for (const [path, url] of Object.entries(SEED_IMAGE_URLS)) {
    const response = await fetch(url);

    await saveImage(getImageId(path), await response.blob());
  }

  await writeDatabase(seed as FakeDatabase);
}

export function ensureSeeded() {
  seeding ??= seedIfEmpty().catch((error: unknown) => {
    seeding = null;
    throw error;
  });

  return seeding;
}

export async function resetDemoData() {
  await seeding?.catch(() => undefined);
  forgetAllImageUrls();
  await clearDatabase();
  seeding = null;
  await ensureSeeded();
}
