import { EvenFrameIcon, CaptionFrameIcon, LineFrameIcon, TextIcon } from "@/ui/icons";
import { ListBox, type ListBoxOption } from "@/ui/list-box";
import { Message } from "@/ui/message";
import { getEmptyTextName, getPhotoName } from "../../../helpers/layer-names";
import { getLayerStack } from "../../../helpers/layer-stack";
import { useEditorActions, useEditorStore } from "../../../state/editor-provider";
import { getSelectedTarget } from "../../../state/editor-selectors";
import type { LayerTarget, StampFrame, StampLayer } from "../../../types/editor-state";
import styles from "./layers-list.module.css";

const FRAME_LABELS: Record<StampFrame["kind"], string> = {
  even: "Even frame",
  caption: "Caption frame",
  line: "Line frame",
};

const FRAME_ICONS: Record<StampFrame["kind"], ListBoxOption["lead"]> = {
  even: { kind: "icon", icon: <EvenFrameIcon /> },
  caption: { kind: "icon", icon: <CaptionFrameIcon /> },
  line: { kind: "icon", icon: <LineFrameIcon /> },
};

const FRAME_OPTION_ID = "frame";

function getOptionId(target: LayerTarget) {
  return target.kind === "frame" ? FRAME_OPTION_ID : `${target.kind}:${target.id}`;
}

function getLayerTarget(layer: StampLayer): LayerTarget {
  if (layer.kind === "photo") {
    return { kind: "photo", id: layer.photo.id };
  }

  if (layer.kind === "text") {
    return { kind: "text", id: layer.text.id };
  }

  return { kind: "frame" };
}

export function LayersList() {
  const photos = useEditorStore((state) => state.photos);
  const texts = useEditorStore((state) => state.texts);
  const frame = useEditorStore((state) => state.frame);
  const interaction = useEditorStore((state) => state.interaction);
  const { select, moveLayer } = useEditorActions();
  const layers = getLayerStack({ photos, texts, frame }).toReversed();
  const targets = new Map(
    layers.map((layer) => [getOptionId(getLayerTarget(layer)), getLayerTarget(layer)]),
  );
  const selected = getSelectedTarget({ interaction });
  const selectedId = selected ? getOptionId(selected) : null;

  function toOption(layer: StampLayer): ListBoxOption {
    const id = getOptionId(getLayerTarget(layer));

    if (layer.kind === "photo") {
      return {
        id,
        label: getPhotoName(photos, layer.photo),
        lead: { kind: "image", src: layer.photo.url },
      };
    }

    if (layer.kind === "text") {
      const label = layer.text.text.replace(/\s+/g, " ").trim();

      return {
        id,
        label: label || getEmptyTextName(texts, layer.text),
        lead: { kind: "icon", icon: <TextIcon /> },
      };
    }

    return { id, label: FRAME_LABELS[layer.frame.kind], lead: FRAME_ICONS[layer.frame.kind] };
  }

  function handleSelect(id: string) {
    const target = targets.get(id);

    if (target && target.kind !== "frame") {
      select(target);
    }
  }

  function handleMove(id: string, targetId: string, position: "before" | "after") {
    const moved = targets.get(id);
    const target = targets.get(targetId);

    if (moved && target) {
      moveLayer(moved, target, position === "before" ? "above" : "below");
    }
  }

  if (layers.length === 0) {
    return (
      <div className={styles.empty}>
        <Message kind="note">No layers on this stamp yet.</Message>
      </div>
    );
  }

  return (
    <ListBox
      label="Stamp layers"
      items={layers.map(toOption)}
      selectedId={selectedId}
      onSelect={handleSelect}
      onMove={handleMove}
    />
  );
}
