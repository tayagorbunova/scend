import { IconChoiceGroup, type IconChoiceOption } from "@/ui/icon-choice-group";
import { Slider } from "@/ui/slider";
import { chooseOption, setValue } from "../lab-store";
import { useExplorationState } from "../use-exploration";
import styles from "./edge-controls.module.css";
import { PerforatedEdgeIcon, PlainEdgeIcon, WavyEdgeIcon } from "./edge-icons";

const EXPLORATION_ID = "stamp-edge";

const EDGE_CHOICES: IconChoiceOption<string>[] = [
  { id: "perforated", label: "Perforated", icon: <PerforatedEdgeIcon /> },
  { id: "plain", label: "Plain", icon: <PlainEdgeIcon /> },
  { id: "wavy", label: "Wavy", icon: <WavyEdgeIcon /> },
];

export function EdgeControls() {
  const edge = useExplorationState(EXPLORATION_ID);
  const [name, control] = Object.entries(edge.controls)[0]!;

  return (
    <div className={styles.controls}>
      <IconChoiceGroup
        label="Edge type"
        options={EDGE_CHOICES}
        selectedId={edge.current}
        onSelect={(id) => chooseOption(EXPLORATION_ID, id)}
      />
      {control.kind === "range" && (
        <Slider
          key={edge.current}
          label={control.label}
          value={Number(edge.values[name])}
          minValue={control.min}
          maxValue={control.max}
          step={control.step}
          onChange={(value) => setValue(EXPLORATION_ID, edge.valuesKey, name, value, control.default)}
        />
      )}
    </div>
  );
}
