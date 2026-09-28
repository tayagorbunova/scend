import { ImageIcon, TextIcon } from "@/ui/icons";
import { ListBox } from "@/ui/list-box";
import { useStampEditorStore } from "../../store";

const IMAGE_KEY = "image";
const TEXT_KEY_PREFIX = "text:";

export default function LayersList() {
  const texts = useStampEditorStore((state) => state.stamp.texts);
  const hasImage = useStampEditorStore((state) => Boolean(state.stamp.image));
  const selection = useStampEditorStore((state) => state.selection);
  const setSelection = useStampEditorStore((state) => state.setSelection);

  const items = [];

  if (hasImage) {
    items.push({ id: IMAGE_KEY, label: "Bottle", icon: <ImageIcon /> });
  }

  texts.forEach((text, index) => {
    items.push({
      id: `${TEXT_KEY_PREFIX}${text.id}`,
      label: text.text || `Empty text ${index + 1}`,
      icon: <TextIcon />,
    });
  });

  let selectedKey: string | null = null;

  if (selection?.kind === "image") {
    selectedKey = IMAGE_KEY;
  } else if (selection?.kind === "text") {
    selectedKey = `${TEXT_KEY_PREFIX}${selection.id}`;
  }

  function handleSelectionChange(key: string) {
    if (key === IMAGE_KEY) {
      setSelection({ kind: "image" });
      return;
    }

    setSelection({ kind: "text", id: key.slice(TEXT_KEY_PREFIX.length) });
  }

  return (
    <ListBox
      label="Stamp layers"
      items={items}
      selectedKey={selectedKey}
      onSelectionChange={handleSelectionChange}
    />
  );
}
