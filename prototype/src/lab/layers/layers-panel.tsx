import {
  closestCenter,
  DndContext,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type Modifier,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState, type CSSProperties } from "react";
import type { StampBorder } from "@/features/editor/types/editor-state";
import { BorderIcon, CaptionBorderIcon, LineBorderIcon } from "@/ui/icons";
import type { Values } from "../types";
import type { LayerKey } from "./layer-order";
import "./layers.css";

export type LayerRow =
  | { key: LayerKey; kind: "photo"; label: string; src: string }
  | { key: LayerKey; kind: "text"; label: string }
  | { key: LayerKey; kind: "border"; label: string; borderKind: StampBorder["kind"] };

type LayersPanelProps = {
  values: Values;
  rows: LayerRow[];
  selectedKey: LayerKey | null;
  onSelect: (row: LayerRow) => void;
  onMove: (keys: LayerKey[]) => void;
};

const BORDER_ICONS = { frame: BorderIcon, caption: CaptionBorderIcon, line: LineBorderIcon };

const lockToVerticalAxis: Modifier = ({ transform }) => ({ ...transform, x: 0 });

function GripIcon() {
  return (
    <svg viewBox="0 0 10 16" width="10" height="16" fill="currentColor" aria-hidden="true">
      {[3, 8, 13].flatMap((y) => [<circle key={`l${y}`} cx="2.5" cy={y} r="1.25" />, <circle key={`r${y}`} cx="7.5" cy={y} r="1.25" />])}
    </svg>
  );
}

function LetterIcon() {
  return (
    <svg viewBox="2 2.78 16 16" width="100%" height="100%" fill="currentColor" aria-hidden="true">
      <path d="M16.393 7.47617V3.77578C16.393 3.59219 16.2442 3.44336 16.0602 3.44336H10H3.93987C3.75588 3.44336 3.60706 3.59219 3.60706 3.77578V7.47617C3.60706 7.66016 3.75588 7.80898 3.93987 7.80898H5.70706C5.89065 7.80898 6.03948 7.66016 6.03948 7.47617V6.20859C6.03948 6.02461 6.1887 5.87578 6.37229 5.87578H8.45081C8.63479 5.87578 8.78362 6.02461 8.78362 6.20859V15.3547C8.78362 15.5387 8.63479 15.6875 8.45081 15.6875H7.54182C7.35784 15.6875 7.20901 15.8363 7.20901 16.0203V17.7875C7.20901 17.9711 7.35784 18.1199 7.54182 18.1199H10H12.4582C12.6422 18.1199 12.791 17.9711 12.791 17.7875V16.0203C12.791 15.8363 12.6422 15.6875 12.4582 15.6875H11.5492C11.3653 15.6875 11.2164 15.5387 11.2164 15.3547V6.20859C11.2164 6.02461 11.3653 5.87578 11.5492 5.87578H13.6278C13.8114 5.87578 13.9606 6.02461 13.9606 6.20859V7.47617C13.9606 7.66016 14.1094 7.80898 14.293 7.80898H16.0602C16.2442 7.80898 16.393 7.66016 16.393 7.47617Z" />
    </svg>
  );
}

function Lead({ row }: { row: LayerRow }) {
  if (row.kind === "photo") {
    return (
      <span className="lab-layers__lead lab-layers__thumb">
        <img src={row.src} alt="" draggable={false} />
      </span>
    );
  }

  const Icon = row.kind === "border" ? BORDER_ICONS[row.borderKind] : LetterIcon;

  return (
    <span className="lab-layers__lead">
      <Icon />
    </span>
  );
}

type LayerItemProps = {
  row: LayerRow;
  isSelected: boolean;
  onSelect: (row: LayerRow) => void;
};

function LayerItem({ row, isSelected, onSelect }: LayerItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: row.key,
    transition: { duration: 200, easing: "cubic-bezier(0.2, 0, 0, 1)" },
  });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className="lab-layers__row"
      data-kind={row.kind}
      data-selected={isSelected || undefined}
      data-dragging={isDragging || undefined}
      onClick={() => onSelect(row)}
      {...attributes}
      {...listeners}
      role="option"
      aria-selected={isSelected}
    >
      <Lead row={row} />
      <span className="lab-layers__label">{row.label}</span>
      <span className="lab-layers__grip">
        <GripIcon />
      </span>
    </li>
  );
}

export function LayersPanel({ values, rows, selectedKey, onSelect, onMove }: LayersPanelProps) {
  const [isDragging, setIsDragging] = useState(false);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 6 } }),
  );
  const keys = rows.map((row) => row.key);
  const style = {
    "--layers-row-height": `${values.rowHeight}px`,
    "--layers-thumb": `${values.thumbnail}px`,
    "--layers-tint": `${values.tint}%`,
    "--layers-side": `${values.side}px`,
  } as CSSProperties;

  function handleDragEnd(event: DragEndEvent) {
    const from = keys.indexOf(event.active.id as LayerKey);
    const to = event.over ? keys.indexOf(event.over.id as LayerKey) : -1;

    setIsDragging(false);

    if (from !== -1 && to !== -1 && from !== to) {
      onMove(arrayMove(keys, from, to));
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[lockToVerticalAxis]}
      onDragStart={() => setIsDragging(true)}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setIsDragging(false)}
    >
      <SortableContext items={keys} strategy={verticalListSortingStrategy}>
        <ul
          className="lab-layers"
          style={style}
          data-text={values.text}
          data-grip={values.grip}
          data-dragging-list={isDragging || undefined}
          role="listbox"
          aria-label="Stamp layers"
        >
          {rows.map((row) => (
            <LayerItem key={row.key} row={row} isSelected={row.key === selectedKey} onSelect={onSelect} />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
