import type { EditorState, StampLayer } from "../types/editor-state";

type LayerSource = Pick<EditorState, "photos" | "texts" | "border">;

export function getZIndex(layer: StampLayer) {
  if (layer.kind === "photo") {
    return layer.photo.placement.zIndex;
  }

  if (layer.kind === "text") {
    return layer.text.zIndex;
  }

  return layer.border.zIndex;
}

export function getLayerStack(source: LayerSource): StampLayer[] {
  const layers: StampLayer[] = [
    ...source.photos.map((photo) => ({ kind: "photo" as const, photo })),
    ...source.texts.map((text) => ({ kind: "text" as const, text })),
  ];

  if (source.border) {
    layers.push({ kind: "border", border: source.border });
  }

  return layers.toSorted((a, b) => getZIndex(a) - getZIndex(b));
}
