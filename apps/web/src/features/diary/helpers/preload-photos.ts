import type { DiaryPhoto } from "@scend/contracts";

const PRELOAD_TIMEOUT_MS = 5000;

function preloadPhoto(url: DiaryPhoto["url"]) {
  const image = new Image();

  image.src = url;

  return image.decode();
}

export async function preloadPhotos(photos: DiaryPhoto[]) {
  const timeout = new Promise((resolve) => setTimeout(resolve, PRELOAD_TIMEOUT_MS));

  await Promise.race([Promise.allSettled(photos.map((photo) => preloadPhoto(photo.url))), timeout]);
}
