import { ColorPicker } from "@/ui/color-picker";
import { useStampEditorStore } from "../../store";

export default function StampControls() {
  const backgroundColor = useStampEditorStore((state) => state.stamp.backgroundColor);
  const setBackgroundColor = useStampEditorStore((state) => state.setBackgroundColor);

  return (
    <ColorPicker label="Background color" value={backgroundColor} onChange={setBackgroundColor} />
  );
}
