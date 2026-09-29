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
  isFocusVisible: boolean;
};

type FileDropZoneProps = {
  label: string;
  dropLabel: string;
  acceptedFileTypes: string[];
  onSelect: (files: File[]) => void;
  children: (state: FileDropZoneState) => ReactNode;
};

export default function FileDropZone({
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

  async function handleDrop({ items }: { items: DropItem[] }) {
    const fileItems = items
      .filter(isFileDropItem)
      .filter((item) => acceptedFileTypes.includes(item.type));
    const files = await Promise.all(fileItems.map((item) => item.getFile()));

    if (files.length > 0) {
      onSelect(files);
    }
  }

  function handleSelect(fileList: FileList | null) {
    if (!fileList) {
      return;
    }

    onSelect(Array.from(fileList));
  }

  return (
    <DropZone
      className={styles.zone}
      aria-label={dropLabel}
      getDropOperation={getDropOperation}
      onDrop={handleDrop}
    >
      {({ isDropTarget, isFocusVisible: isDropFocusVisible }) => (
        <FileTrigger acceptedFileTypes={acceptedFileTypes} onSelect={handleSelect}>
          <Button className={styles.button} aria-label={label}>
            {({ isHovered, isFocusVisible }) =>
              children({
                isDropTarget,
                isHovered,
                isFocusVisible: isDropFocusVisible || isFocusVisible,
              })
            }
          </Button>
        </FileTrigger>
      )}
    </DropZone>
  );
}
