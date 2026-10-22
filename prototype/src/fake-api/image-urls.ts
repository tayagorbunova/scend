import { ApiError } from "@/lib/api/api-error";
import { readImage } from "./database";

const urls = new Map<string, string>();

export async function getImageUrl(id: string) {
  const known = urls.get(id);

  if (known) {
    return known;
  }

  const image = await readImage(id);

  if (!image) {
    throw new ApiError(400, "PHOTO_UNAVAILABLE");
  }

  const url = URL.createObjectURL(image);

  urls.set(id, url);

  return url;
}

export function forgetImageUrl(id: string) {
  const url = urls.get(id);

  if (url) {
    URL.revokeObjectURL(url);
    urls.delete(id);
  }
}

export function forgetAllImageUrls() {
  for (const id of [...urls.keys()]) {
    forgetImageUrl(id);
  }
}
