import { ImageIcon, TextIcon } from "@/ui/icons";
import { ListBox, type ListBoxOption } from "@/ui/list-box";
import { useEditorActions, useEditorStore } from "../../../state/editor-provider";
import { getSelectedTarget } from "../../../state/editor-selectors";
import type { EditorTarget } from "../../../types/editor-state";

const PHOTO_ID = "photo";
const TEXT_ID_PREFIX = "text:";

function toOptionId(target: EditorTarget) {
  return target.kind === "photo" ? PHOTO_ID : `${TEXT_ID_PREFIX}${target.id}`;
}

function toTarget(optionId: ListBoxOption["id"]): EditorTarget {
  if (optionId === PHOTO_ID) {
    return { kind: "photo" };
  }

  return { kind: "text", id: optionId.slice(TEXT_ID_PREFIX.length) };
}

export function LayersList() {
  const photo = useEditorStore((state) => state.photo);
  const texts = useEditorStore((state) => state.texts);
  const interaction = useEditorStore((state) => state.interaction);
  const { select } = useEditorActions();
  const items: ListBoxOption[] = [];

  if (photo) {
    items.push({ id: PHOTO_ID, label: "Bottle", icon: <ImageIcon /> });
  }

  texts.forEach((text, index) => {
    items.push({
      id: toOptionId({ kind: "text", id: text.id }),
      label: text.text.trim() || `Empty text ${index + 1}`,
      icon: <TextIcon />,
    });
  });

  const selected = getSelectedTarget({ interaction });
  const selectedId = selected ? toOptionId(selected) : null;

  return (
    <ListBox
      label="Stamp layers"
      items={items}
      selectedId={selectedId}
      onSelect={(optionId) => select(toTarget(optionId))}
    />
  );
}
