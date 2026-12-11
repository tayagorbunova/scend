import { Message } from "@/ui/message";
import { photoKey, textKey, type LayerKey } from "../../../../../lab/layers/layer-order";
import { LayersPanel, type LayerRow } from "../../../../../lab/layers/layers-panel";
import { useExploration } from "../../../../../lab/use-exploration";
import { useEditorActions, useEditorStore, useLayerOrder } from "../../../state/editor-provider";
import { getSelectedTarget } from "../../../state/editor-selectors";
import type { EditorTarget, StampBorder } from "../../../types/editor-state";

const BORDER_LABELS: Record<StampBorder["kind"], string> = {
  frame: "Frame",
  caption: "Caption",
  line: "Line",
};

function toKey(target: EditorTarget) {
  return target.kind === "photo" ? photoKey(target.id) : textKey(target.id);
}

export function LayersList() {
  const { values, key } = useExploration("layers");
  const photos = useEditorStore((state) => state.photos);
  const texts = useEditorStore((state) => state.texts);
  const border = useEditorStore((state) => state.border);
  const interaction = useEditorStore((state) => state.interaction);
  const { select } = useEditorActions();
  const { order, setOrder } = useLayerOrder();
  const selected = getSelectedTarget({ interaction });

  function toRow(layer: LayerKey): LayerRow {
    if (layer === "border" && border) {
      return { key: layer, kind: "border", label: `${BORDER_LABELS[border.kind]} border`, borderKind: border.kind };
    }

    const photoIndex = photos.findIndex((photo) => photoKey(photo.id) === layer);
    const photo = photos[photoIndex];

    if (photo) {
      return { key: layer, kind: "photo", label: `Image ${photoIndex + 1}`, src: photo.url };
    }

    const textIndex = texts.findIndex((candidate) => textKey(candidate.id) === layer);
    const label = texts[textIndex]?.text.replace(/\s+/g, " ").trim();

    return { key: layer, kind: "text", label: label || `Empty text ${textIndex + 1}` };
  }

  function handleSelect(row: LayerRow) {
    const [kind, id] = [row.kind, row.key.slice(row.key.indexOf(":") + 1)];

    if (kind === "photo" || kind === "text") {
      select({ kind, id });
    }
  }

  if (order.length === 0) {
    return <Message kind="note">No layers on this stamp yet.</Message>;
  }

  return (
    <LayersPanel
      key={key}
      values={values}
      rows={order.toReversed().map(toRow)}
      selectedKey={selected ? toKey(selected) : null}
      onSelect={handleSelect}
      onMove={(keys) => setOrder(keys.toReversed())}
    />
  );
}
