"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import {
  DropIndicator,
  ListBox as AriaListBox,
  ListBoxItem,
  useDragAndDrop,
  type DroppableCollectionReorderEvent,
  type Selection,
} from "react-aria-components";
import { CrackedPictureIcon, GripIcon } from "../icons";
import styles from "./list-box.module.css";

export type ListBoxOption = {
  id: string;
  label: string;
  lead: { kind: "icon"; icon: ReactNode } | { kind: "image"; src: string };
};

type ListBoxProps = {
  label: string;
  items: ListBoxOption[];
  selectedId: ListBoxOption["id"] | null;
  onSelect: (id: ListBoxOption["id"]) => void;
  onMove: (
    id: ListBoxOption["id"],
    targetId: ListBoxOption["id"],
    position: "before" | "after",
  ) => void;
};

type ThumbnailProps = {
  src: string;
};

type LeadProps = {
  lead: ListBoxOption["lead"];
};

type OptionContentProps = {
  option: ListBoxOption;
  hasGrip: boolean;
};

const OPTION_DRAG_TYPE = "application/x-scend-option";

function Thumbnail({ src }: ThumbnailProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (failedSrc === src) {
    return (
      <span className={styles.lead}>
        <CrackedPictureIcon />
      </span>
    );
  }

  return (
    <span className={`${styles.lead} ${styles.thumbnail}`}>
      <Image
        className={styles.image}
        src={src}
        alt=""
        crossOrigin="anonymous"
        draggable={false}
        fill
        unoptimized
        onError={() => setFailedSrc(src)}
      />
    </span>
  );
}

function Lead({ lead }: LeadProps) {
  if (lead.kind === "image") {
    return <Thumbnail src={lead.src} />;
  }

  return <span className={styles.lead}>{lead.icon}</span>;
}

function OptionContent({ option, hasGrip }: OptionContentProps) {
  return (
    <>
      <Lead lead={option.lead} />
      <span className={styles.label} dir="auto">
        {option.label}
      </span>
      {hasGrip && (
        <span className={styles.grip}>
          <GripIcon />
        </span>
      )}
    </>
  );
}

export function ListBox({ label, items, selectedId, onSelect, onMove }: ListBoxProps) {
  const selectedKeys = selectedId === null ? [] : [selectedId];
  const lastId = items.at(-1)?.id;
  const hasGrip = items.length > 1;

  function renderDragPreview(dragged: Record<string, string>[]) {
    const option = items.find((item) => item.id === dragged[0]?.[OPTION_DRAG_TYPE]);

    return (
      <div className={`${styles.item} ${styles.preview}`}>
        {option && <OptionContent option={option} hasGrip />}
      </div>
    );
  }

  function handleReorder(event: DroppableCollectionReorderEvent) {
    const [key] = event.keys;

    if (key !== undefined && event.target.dropPosition !== "on") {
      onMove(String(key), String(event.target.key), event.target.dropPosition);
    }
  }

  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) =>
      items
        .filter((item) => keys.has(item.id))
        .map((item) => ({ "text/plain": item.label, [OPTION_DRAG_TYPE]: item.id })),
    renderDragPreview,
    renderDropIndicator: (target) => <DropIndicator target={target} className={styles.drop} />,
    onReorder: handleReorder,
  });

  function handleSelectionChange(selection: Selection) {
    if (selection === "all") {
      return;
    }

    const [key] = selection;

    if (key !== undefined) {
      onSelect(String(key));
    }
  }

  return (
    <AriaListBox
      aria-label={label}
      items={items}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={selectedKeys}
      dragAndDropHooks={dragAndDropHooks}
      autoFocus="first"
      className={styles.listBox}
      onSelectionChange={handleSelectionChange}
    >
      {(item) => (
        <ListBoxItem
          id={item.id}
          textValue={item.label}
          className={`${styles.item} ${item.id === lastId ? styles.last : ""}`}
        >
          <OptionContent option={item} hasGrip={hasGrip} />
        </ListBoxItem>
      )}
    </AriaListBox>
  );
}
