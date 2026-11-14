import { readDatabase, readImage, type StartingCollection } from "./database";

const CHUNK_SIZE = 0x8000;

async function toBase64(image: Blob) {
  const bytes = new Uint8Array(await image.arrayBuffer());
  let binary = "";

  for (let index = 0; index < bytes.length; index += CHUNK_SIZE) {
    binary += String.fromCharCode(...bytes.subarray(index, index + CHUNK_SIZE));
  }

  return btoa(binary);
}

export async function saveStartingCollection() {
  const { stamps, privateFragrances } = await readDatabase();
  const database: StartingCollection = { stamps, privateFragrances };
  const ids = database.stamps.flatMap((stamp) =>
    [stamp.pictureImageId, stamp.photoImageId].filter((id): id is string => id !== null),
  );
  const images = [];

  for (const id of ids) {
    const image = await readImage(id);

    if (!image) {
      throw new Error(`The image ${id} is missing, so the starting collection was not saved`);
    }

    images.push({ id, type: image.type, base64: await toBase64(image) });
  }

  const response = await fetch("/__prototype/save-seed", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ database, images }),
  });

  if (!response.ok) {
    throw new Error(`Saving the starting collection failed: ${await response.text()}`);
  }
}
