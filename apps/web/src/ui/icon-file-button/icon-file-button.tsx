"use client";

import type { ComponentProps } from "react";
import { FileTrigger } from "react-aria-components";
import { IconButton } from "../icon-button";

type IconFileButtonProps = Pick<
  ComponentProps<typeof IconButton>,
  "label" | "variant" | "size" | "iconSize" | "isDisabled" | "children"
> & {
  acceptedFileTypes: readonly string[];
  allowsMultiple?: boolean;
  onSelect: (files: File[]) => void;
};

export function IconFileButton({
  acceptedFileTypes,
  allowsMultiple = false,
  onSelect,
  ...buttonProps
}: IconFileButtonProps) {
  function handleSelect(files: FileList | null) {
    if (files && files.length > 0) {
      onSelect([...files]);
    }
  }

  return (
    <FileTrigger
      acceptedFileTypes={[...acceptedFileTypes]}
      allowsMultiple={allowsMultiple}
      onSelect={handleSelect}
    >
      <IconButton {...buttonProps} />
    </FileTrigger>
  );
}
