import { Slider } from "@/ui/slider";
import { useStampEditorStore } from "../../store";
import styles from "./effects-controls.module.css";

export default function EffectsControls() {
  const noise = useStampEditorStore((state) => state.stamp.noise);
  const setNoise = useStampEditorStore((state) => state.setNoise);

  return (
    <div className={styles.effects}>
      <Slider
        label="Noise"
        value={noise}
        minValue={0}
        maxValue={1}
        step={0.01}
        formatOptions={{ style: "percent" }}
        onChange={setNoise}
      />
    </div>
  );
}
