import { ImageIcon, TextIcon } from "@/ui/icons";
import { ListBox, type ListBoxOption } from "@/ui/list-box";
import { useEditorDispatch, useEditorState } from "../state/editor-provider";
import { getSelectedTarget, type EditorTarget } from "../state/editor-state";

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
  const state = useEditorState();
  const dispatch = useEditorDispatch();
  const items: ListBoxOption[] = [];

  if (state.photo) {
    items.push({ id: PHOTO_ID, label: "Bottle", icon: <ImageIcon /> });
  }

  state.texts.forEach((text, index) => {
    items.push({
      id: toOptionId({ kind: "text", id: text.id }),
      label: text.text.trim() || `Empty text ${index + 1}`,
      icon: <TextIcon />,
    });
  });

  const selected = getSelectedTarget(state);
  const selectedId = selected ? toOptionId(selected) : null;

  function handleSelect(optionId: ListBoxOption["id"]) {
    dispatch({ type: "select", target: toTarget(optionId) });
  }

  return (
    <ListBox label="Stamp layers" items={items} selectedId={selectedId} onSelect={handleSelect} />
  );
}
