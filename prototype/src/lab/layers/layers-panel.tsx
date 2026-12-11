import {
  closestCenter,
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type Modifier,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  type SortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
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
  version: string;
  values: Values;
  rows: LayerRow[];
  selectedKey: LayerKey | null;
  onSelect: (row: LayerRow) => void;
  onMove: (keys: LayerKey[]) => void;
};

const BORDER_ICONS = { frame: BorderIcon, caption: CaptionBorderIcon, line: LineBorderIcon };

const lockToVerticalAxis: Modifier = ({ transform }) => ({ ...transform, x: 0 });

const keepInPlace: SortingStrategy = () => null;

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

function RowContent({ row, number, version }: { row: LayerRow; number: number; version: string }) {
  return (
    <>
      {version === "stamp-type" && (
        <>
          <span className="lab-layers__marker" aria-hidden="true" />
          <span className="lab-layers__number">{String(number).padStart(2, "0")}</span>
        </>
      )}
      <Lead row={row} />
      <span className="lab-layers__label">{row.label}</span>
      {version === "quiet" && (
        <span className="lab-layers__grip">
          <GripIcon />
        </span>
      )}
    </>
  );
}

type LayerItemProps = {
  row: LayerRow;
  number: number;
  version: string;
  isSelected: boolean;
  isLine: boolean;
  drop: "before" | "after" | undefined;
  onSelect: (row: LayerRow) => void;
};

function LayerItem({ row, number, version, isSelected, isLine, drop, onSelect }: LayerItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: row.key,
    transition: { duration: 200, easing: "cubic-bezier(0.2, 0, 0, 1)" },
  });
  const style = isLine ? undefined : { transform: CSS.Translate.toString(transform), transition };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className="lab-layers__row"
      data-kind={row.kind}
      data-selected={isSelected || undefined}
      data-dragging={isDragging || undefined}
      data-drop={drop}
      onClick={() => onSelect(row)}
      {...attributes}
      {...listeners}
      role="option"
      aria-selected={isSelected}
    >
      <RowContent row={row} number={number} version={version} />
    </li>
  );
}

export function LayersPanel({ version, values, rows, selectedKey, onSelect, onMove }: LayersPanelProps) {
  const [activeKey, setActiveKey] = useState<LayerKey | null>(null);
  const [overKey, setOverKey] = useState<LayerKey | null>(null);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 6 } }),
  );
  const keys = rows.map((row) => row.key);
  const isLine = values.drag === "Line";
  const activeIndex = activeKey ? keys.indexOf(activeKey) : -1;
  const overIndex = overKey ? keys.indexOf(overKey) : -1;
  const activeRow = rows[activeIndex];
  const className = `lab-layers lab-layers--${version}`;
  const dataset = {
    "data-selection": values.selection,
    "data-grip": values.grip,
    "data-marker": values.marker,
    "data-numbers": values.numbers,
    "data-drag": values.drag,
    "data-dragging-list": activeKey ? "" : undefined,
  };
  const style = {
    "--layers-row-height": `${values.rowHeight}px`,
    "--layers-card-height": `${values.cardHeight}px`,
    "--layers-thumb": `${values.thumbnail}px`,
    "--layers-gap": `${values.gap}px`,
    "--layers-lift": values.lift,
    "--layers-text-size": `${values.textSize}px`,
  } as CSSProperties;

  function getDrop(key: LayerKey) {
    if (!isLine || activeIndex === -1 || key !== overKey || overIndex === activeIndex) {
      return undefined;
    }

    return overIndex > activeIndex ? "after" : "before";
  }

  function handleDragStart(event: DragStartEvent) {
    setActiveKey(event.active.id as LayerKey);
  }

  function handleDragOver(event: DragOverEvent) {
    setOverKey((event.over?.id as LayerKey | undefined) ?? null);
  }

  function handleDragEnd(event: DragEndEvent) {
    const from = keys.indexOf(event.active.id as LayerKey);
    const to = event.over ? keys.indexOf(event.over.id as LayerKey) : -1;

    setActiveKey(null);
    setOverKey(null);

    if (from !== -1 && to !== -1 && from !== to) {
      onMove(arrayMove(keys, from, to));
    }
  }

  function handleDragCancel() {
    setActiveKey(null);
    setOverKey(null);
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[lockToVerticalAxis]}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <SortableContext items={keys} strategy={isLine ? keepInPlace : verticalListSortingStrategy}>
        <ul className={className} style={style} {...dataset} role="listbox" aria-label="Stamp layers">
          {rows.map((row, index) => (
            <LayerItem
              key={row.key}
              row={row}
              number={index + 1}
              version={version}
              isSelected={row.key === selectedKey}
              isLine={isLine}
              drop={getDrop(row.key)}
              onSelect={onSelect}
            />
          ))}
        </ul>
      </SortableContext>
      {isLine &&
        createPortal(
          <DragOverlay zIndex={100001} dropAnimation={{ duration: 160, easing: "cubic-bezier(0.2, 0, 0, 1)" }}>
            {activeRow && (
              <div className={className} style={style} {...dataset}>
                <div
                  className="lab-layers__row"
                  data-kind={activeRow.kind}
                  data-selected={activeRow.key === selectedKey || undefined}
                  data-overlay=""
                >
                  <RowContent row={activeRow} number={activeIndex + 1} version={version} />
                </div>
              </div>
            )}
          </DragOverlay>,
          document.body,
        )}
    </DndContext>
  );
}
