import type { Key } from "react-aria-components";
import { ColorPicker } from "@/ui/color-picker";
import { Select } from "@/ui/select";
import { Slider } from "@/ui/slider";
import { useStampEditorStore } from "../../store";

const NO_SELECTION_KEY = "none";
const IMAGE_KEY = "image";
const TEXT_KEY_PREFIX = "text:";

export default function StampControls() {
  const texts = useStampEditorStore((state) => state.stamp.texts);
  const hasImage = useStampEditorStore((state) => Boolean(state.stamp.image));
  const selection = useStampEditorStore((state) => state.selection);
  const backgroundColor = useStampEditorStore((state) => state.stamp.backgroundColor);
  const noise = useStampEditorStore((state) => state.stamp.noise);
  const setSelection = useStampEditorStore((state) => state.setSelection);
  const setBackgroundColor = useStampEditorStore((state) => state.setBackgroundColor);
  const setNoise = useStampEditorStore((state) => state.setNoise);

  const items = [{ id: NO_SELECTION_KEY, label: "None" }];

  if (hasImage) {
    items.push({ id: IMAGE_KEY, label: "Bottle" });
  }

  texts.forEach((text, index) => {
    items.push({
      id: `${TEXT_KEY_PREFIX}${text.id}`,
      label: text.text || `Empty text ${index + 1}`,
    });
  });

  let selectedKey = NO_SELECTION_KEY;

  if (selection?.kind === "image") {
    selectedKey = IMAGE_KEY;
  } else if (selection?.kind === "text") {
    selectedKey = `${TEXT_KEY_PREFIX}${selection.id}`;
  }

  function handleSelectionChange(key: Key) {
    const value = String(key);

    if (value === NO_SELECTION_KEY) {
      setSelection(null);
      return;
    }

    if (value === IMAGE_KEY) {
      setSelection({ kind: "image" });
      return;
    }

    setSelection({ kind: "text", id: value.slice(TEXT_KEY_PREFIX.length) });
  }

  return (
    <>
      <Select
        label="Selected object"
        items={items}
        selectedKey={selectedKey}
        onSelectionChange={handleSelectionChange}
      />
      <ColorPicker label="Background color" value={backgroundColor} onChange={setBackgroundColor} />
      <Slider
        label="Noise"
        value={noise}
        minValue={0}
        maxValue={1}
        step={0.01}
        formatOptions={{ style: "percent" }}
        onChange={setNoise}
      />
    </>
  );
}
