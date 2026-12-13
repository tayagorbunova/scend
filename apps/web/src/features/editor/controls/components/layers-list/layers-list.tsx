import { BorderIcon, CaptionBorderIcon, LineBorderIcon, TextIcon } from "@/ui/icons";
import { ListBox, type ListBoxOption } from "@/ui/list-box";
import { Message } from "@/ui/message";
import { getLayerStack } from "../../../helpers/layer-stack";
import { useEditorActions, useEditorStore } from "../../../state/editor-provider";
import { getSelectedTarget } from "../../../state/editor-selectors";
import type { LayerTarget, StampBorder, StampLayer } from "../../../types/editor-state";
import styles from "./layers-list.module.css";

const BORDER_LABELS: Record<StampBorder["kind"], string> = {
  frame: "Frame border",
  caption: "Caption border",
  line: "Line border",
};

const BORDER_ICONS: Record<StampBorder["kind"], ListBoxOption["lead"]> = {
  frame: { kind: "icon", icon: <BorderIcon /> },
  caption: { kind: "icon", icon: <CaptionBorderIcon /> },
  line: { kind: "icon", icon: <LineBorderIcon /> },
};

const BORDER_OPTION_ID = "border";

function getOptionId(target: LayerTarget) {
  return target.kind === "border" ? BORDER_OPTION_ID : `${target.kind}:${target.id}`;
}

function getLayerTarget(layer: StampLayer): LayerTarget {
  if (layer.kind === "photo") {
    return { kind: "photo", id: layer.photo.id };
  }

  if (layer.kind === "text") {
    return { kind: "text", id: layer.text.id };
  }

  return { kind: "border" };
}

export function LayersList() {
  const photos = useEditorStore((state) => state.photos);
  const texts = useEditorStore((state) => state.texts);
  const border = useEditorStore((state) => state.border);
  const interaction = useEditorStore((state) => state.interaction);
  const { select, moveLayer } = useEditorActions();
  const layers = getLayerStack({ photos, texts, border }).toReversed();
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
        label: `Image ${photos.indexOf(layer.photo) + 1}`,
        lead: { kind: "image", src: layer.photo.url },
      };
    }

    if (layer.kind === "text") {
      const label = layer.text.text.replace(/\s+/g, " ").trim();

      return {
        id,
        label: label || `Empty text ${texts.indexOf(layer.text) + 1}`,
        lead: { kind: "icon", icon: <TextIcon /> },
      };
    }

    return { id, label: BORDER_LABELS[layer.border.kind], lead: BORDER_ICONS[layer.border.kind] };
  }

  function handleSelect(id: string) {
    const target = targets.get(id);

    if (target && target.kind !== "border") {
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
