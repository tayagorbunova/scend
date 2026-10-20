"use client";

import type { ReactNode } from "react";
import {
  Button,
  DropZone,
  FileTrigger,
  isFileDropItem,
  type DragTypes,
  type DropItem,
  type DropOperation,
} from "react-aria-components";
import styles from "./file-drop-zone.module.css";

type FileDropZoneState = {
  isDropTarget: boolean;
  isHovered: boolean;
};

type FileDropZoneProps = {
  label: string;
  dropLabel: string;
  acceptedFileTypes: readonly string[];
  onSelect: (file: File) => void;
  children: (state: FileDropZoneState) => ReactNode;
};

export function FileDropZone({
  label,
  dropLabel,
  acceptedFileTypes,
  onSelect,
  children,
}: FileDropZoneProps) {
  function getDropOperation(types: DragTypes): DropOperation {
    if (acceptedFileTypes.some((type) => types.has(type))) {
      return "copy";
    }

    return "cancel";
  }

  async function selectDroppedFile(items: DropItem[]) {
    const item = items
      .filter(isFileDropItem)
      .find((fileItem) => acceptedFileTypes.includes(fileItem.type));

    if (item) {
      onSelect(await item.getFile());
    }
  }

  function handleSelect(files: FileList | null) {
    const file = files?.item(0);

    if (file) {
      onSelect(file);
    }
  }

  return (
    <DropZone
      className={styles.zone}
      aria-label={dropLabel}
      getDropOperation={getDropOperation}
      onDrop={(event) => void selectDroppedFile(event.items)}
    >
      {({ isDropTarget }) => (
        <FileTrigger acceptedFileTypes={[...acceptedFileTypes]} onSelect={handleSelect}>
          <Button className={styles.button} aria-label={label}>
            {({ isHovered }) => children({ isDropTarget, isHovered })}
          </Button>
        </FileTrigger>
      )}
    </DropZone>
  );
}
