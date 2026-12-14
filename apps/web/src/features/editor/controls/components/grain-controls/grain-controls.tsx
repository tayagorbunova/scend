import { Slider } from "@/ui/slider";
import { useEditorActions, useEditorStore } from "../../../state/editor-provider";

export function GrainControls() {
  const noise = useEditorStore((state) => state.noise);
  const { setNoise } = useEditorActions();

  return (
    <Slider
      label="Amount"
      value={noise}
      minValue={0}
      maxValue={1}
      step={0.01}
      formatOptions={{ style: "percent" }}
      onChange={setNoise}
    />
  );
}
