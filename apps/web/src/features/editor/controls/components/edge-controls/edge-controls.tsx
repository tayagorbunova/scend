import { EDGE_SIZE_LIMITS } from "@scend/contracts";
import { IconChoiceGroup, type IconChoiceOption } from "@/ui/icon-choice-group";
import { PerforatedEdgeIcon, PlainEdgeIcon, WavyEdgeIcon } from "@/ui/icons";
import { Slider } from "@/ui/slider";
import { useEditorActions, useEditorStore } from "../../../state/editor-provider";
import type { EdgeChoice } from "../../../types/editor-state";
import styles from "./edge-controls.module.css";

const EDGE_CHOICES: IconChoiceOption<EdgeChoice["kind"]>[] = [
  { id: "perforated", label: "Perforated", icon: <PerforatedEdgeIcon /> },
  { id: "plain", label: "Plain", icon: <PlainEdgeIcon /> },
  { id: "wavy", label: "Wavy", icon: <WavyEdgeIcon /> },
];

const SIZE_LABELS: Record<EdgeChoice["kind"], string> = {
  perforated: "Notch size",
  plain: "Corner radius",
  wavy: "Wave size",
};

export function EdgeControls() {
  const edge = useEditorStore((state) => state.edge);
  const actions = useEditorActions();
  const limits = EDGE_SIZE_LIMITS[edge.kind];

  return (
    <div className={styles.controls}>
      <IconChoiceGroup
        label="Edge type"
        options={EDGE_CHOICES}
        selectedId={edge.kind}
        onSelect={actions.setEdgeKind}
      />
      <Slider
        label={SIZE_LABELS[edge.kind]}
        value={edge.sizes[edge.kind]}
        minValue={limits.min}
        maxValue={limits.max}
        step={1}
        onChange={actions.setEdgeSize}
      />
    </div>
  );
}
