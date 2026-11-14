import { clearDatabase, hasDatabase, saveImage, writeDatabase, type StartingCollection } from "./database";
import { forgetAllImageUrls } from "./image-urls";
import seed from "./seed/seed.json";
import { STARTING_DIARY_ENTRIES } from "./starting-diary-entries";
import { STARTING_FOLDERS } from "./starting-folders";
import { buildStartingWears } from "./starting-wears";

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

  await writeDatabase({
    ...(seed as StartingCollection),
    wears: buildStartingWears(),
    diaryEntries: STARTING_DIARY_ENTRIES,
    folders: STARTING_FOLDERS,
  });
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
