import type { EditorState } from "@/features/editor/types/editor-state";

export type LayerKey = "border" | `photo:${string}` | `text:${string}`;

type LayerSource = Pick<EditorState, "photos" | "texts" | "border">;

export function photoKey(id: string): LayerKey {
  return `photo:${id}`;
}

export function textKey(id: string): LayerKey {
  return `text:${id}`;
}

function getDefaultOrder(source: LayerSource): LayerKey[] {
  return [
    ...source.photos.map((photo) => photoKey(photo.id)),
    ...(source.border ? (["border"] as const) : []),
    ...source.texts.map((text) => textKey(text.id)),
  ];
}

// Bottom to top. New texts land on top; new images and a new border land just above the top image.
export function resolveLayerOrder(stored: LayerKey[] | null, source: LayerSource): LayerKey[] {
  const fallback = getDefaultOrder(source);

  if (!stored) {
    return fallback;
  }

  const order = stored.filter((key) => fallback.includes(key));

  for (const key of fallback) {
    if (order.includes(key)) {
      continue;
    }

    if (key.startsWith("text:")) {
      order.push(key);
      continue;
    }

    const topPhoto = order.findLastIndex((existing) => existing.startsWith("photo:"));
    order.splice(topPhoto + 1, 0, key);
  }

  return order;
}
