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
import { BorderIcon, CaptionBorderIcon, LineBorderIcon, TextIcon } from "@/ui/icons";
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

function Lead({ row }: { row: LayerRow }) {
  if (row.kind === "photo") {
    return (
      <span className="lab-layers__lead lab-layers__thumb">
        <img src={row.src} alt="" draggable={false} />
      </span>
    );
  }

  const Icon = row.kind === "border" ? BORDER_ICONS[row.borderKind] : TextIcon;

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
