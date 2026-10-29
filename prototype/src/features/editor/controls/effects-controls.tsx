import { Slider } from "@/ui/slider";
import { useEditorDispatch, useEditorState } from "../state/editor-provider";
import styles from "./effects-controls.module.css";

export function EffectsControls() {
  const { noise } = useEditorState();
  const dispatch = useEditorDispatch();

  function handleNoiseChange(value: number) {
    dispatch({ type: "setNoise", noise: value });
  }

  return (
    <div className={styles.effects}>
      <Slider
        label="Noise"
        value={noise}
        minValue={0}
        maxValue={1}
        step={0.01}
        formatOptions={{ style: "percent" }}
        onChange={handleNoiseChange}
      />
    </div>
  );
}
