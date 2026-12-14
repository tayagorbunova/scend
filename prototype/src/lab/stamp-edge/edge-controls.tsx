import type { ReactNode } from "react";
import { IconChoiceGroup, type IconChoiceOption } from "@/ui/icon-choice-group";
import { Slider } from "@/ui/slider";
import styles from "./edge-controls.module.css";
import { PerforatedEdgeIcon, PlainEdgeIcon, WavyEdgeIcon } from "./edge-icons";
import { chooseEdge, setEdgeSize, useEdge } from "./edge-store";
import { EDGE_KINDS, EDGE_TYPES, type EdgeKind } from "./edge-types";

const EDGE_ICONS: Record<EdgeKind, ReactNode> = {
  perforated: <PerforatedEdgeIcon />,
  plain: <PlainEdgeIcon />,
  wavy: <WavyEdgeIcon />,
};

const EDGE_CHOICES: IconChoiceOption<EdgeKind>[] = EDGE_KINDS.map((kind) => ({
  id: kind,
  label: EDGE_TYPES[kind].label,
  icon: EDGE_ICONS[kind],
}));

export function EdgeControls() {
  const edge = useEdge();
  const type = EDGE_TYPES[edge.kind];

  return (
    <div className={styles.controls}>
      <IconChoiceGroup label="Edge type" options={EDGE_CHOICES} selectedId={edge.kind} onSelect={chooseEdge} />
      <Slider
        key={edge.kind}
        label={type.sizeLabel}
        value={edge.sizes[edge.kind]}
        minValue={type.min}
        maxValue={type.max}
        step={1}
        onChange={setEdgeSize}
      />
    </div>
  );
}
