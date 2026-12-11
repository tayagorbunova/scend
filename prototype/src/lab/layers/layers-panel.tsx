import { useState, type CSSProperties } from "react";
import {
  DropIndicator,
  ListBox,
  ListBoxItem,
  useDragAndDrop,
  type DroppableCollectionReorderEvent,
  type Selection,
} from "react-aria-components";
import type { StampBorder } from "@/features/editor/types/editor-state";
import { BorderIcon, CaptionBorderIcon, CrackedPictureIcon, LineBorderIcon, TextIcon } from "@/ui/icons";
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

const LAYER_DRAG_TYPE = "application/x-scend-layer";

const BORDER_ICONS = { frame: BorderIcon, caption: CaptionBorderIcon, line: LineBorderIcon };

function GripIcon() {
  return (
    <svg viewBox="0 0 10 16" width="10" height="16" fill="currentColor" aria-hidden="true">
      {[3, 8, 13].flatMap((y) => [<circle key={`l${y}`} cx="2.5" cy={y} r="1.25" />, <circle key={`r${y}`} cx="7.5" cy={y} r="1.25" />])}
    </svg>
  );
}

function Thumbnail({ src }: { src: string }) {
  const [hasFailed, setHasFailed] = useState(false);

  if (hasFailed) {
    return (
      <span className="lab-layers__lead">
        <CrackedPictureIcon />
      </span>
    );
  }

  return (
    <span className="lab-layers__lead lab-layers__thumb">
      <img src={src} alt="" draggable={false} onError={() => setHasFailed(true)} />
    </span>
  );
}

function Lead({ row }: { row: LayerRow }) {
  if (row.kind === "photo") {
    return <Thumbnail key={row.src} src={row.src} />;
  }

  const Icon = row.kind === "border" ? BORDER_ICONS[row.borderKind] : TextIcon;

  return (
    <span className="lab-layers__lead">
      <Icon />
    </span>
  );
}

function RowContent({ row }: { row: LayerRow }) {
  return (
    <>
      <Lead row={row} />
      <span className="lab-layers__label" dir="auto">
        {row.label}
      </span>
      <span className="lab-layers__grip" aria-hidden="true">
        <GripIcon />
      </span>
    </>
  );
}

export function LayersPanel({ values, rows, selectedKey, onSelect, onMove }: LayersPanelProps) {
  const keys = rows.map((row) => row.key);
  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (dragged) =>
      [...dragged].map((key) => ({
        "text/plain": rows.find((row) => row.key === key)?.label ?? "",
        [LAYER_DRAG_TYPE]: String(key),
      })),
    renderDragPreview: renderPreview,
    renderDropIndicator: (target) => <DropIndicator target={target} className="lab-layers__drop" />,
    onReorder: handleReorder,
  });
  const style = {
    "--layers-row-height": `${values.rowHeight}px`,
    "--layers-thumb": `${values.thumbnail}px`,
    "--layers-tint": `${values.tint}%`,
  } as CSSProperties;

  function renderPreview(items: Record<string, string>[]) {
    const row = rows.find((candidate) => candidate.key === items[0]?.[LAYER_DRAG_TYPE]);

    return <div className="lab-layers__row lab-layers__preview">{row && <RowContent row={row} />}</div>;
  }

  function handleReorder(event: DroppableCollectionReorderEvent) {
    const moved = keys.filter((key) => event.keys.has(key));
    const rest = keys.filter((key) => !event.keys.has(key));
    const targetIndex = rest.indexOf(event.target.key as LayerKey);
    const insertAt = event.target.dropPosition === "before" ? targetIndex : targetIndex + 1;

    onMove(rest.toSpliced(insertAt, 0, ...moved));
  }

  function handleSelectionChange(selection: Selection) {
    if (selection === "all") {
      return;
    }

    const row = rows.find((candidate) => selection.has(candidate.key));

    if (row) {
      onSelect(row);
    }
  }

  return (
    <div
      className="lab-layers"
      style={style}
      data-text={values.text}
      data-grip={values.grip}
      data-single={rows.length === 1 || undefined}
    >
      <ListBox
        aria-label="Stamp layers"
        className="lab-layers__list"
        items={rows}
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={selectedKey ? [selectedKey] : []}
        dragAndDropHooks={dragAndDropHooks}
        autoFocus="first"
        onSelectionChange={handleSelectionChange}
      >
        {(row) => (
          <ListBoxItem id={row.key} textValue={row.label} className="lab-layers__row">
            <RowContent row={row} />
          </ListBoxItem>
        )}
      </ListBox>
    </div>
  );
}
