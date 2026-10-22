"use client";

import type { ComponentProps } from "react";
import { FileTrigger } from "react-aria-components";
import { Button } from "../button";

type FileButtonProps = Omit<ComponentProps<typeof Button>, "onPress" | "type"> & {
  acceptedFileTypes: readonly string[];
  onSelect: (file: File) => void;
};

export function FileButton({ acceptedFileTypes, onSelect, ...buttonProps }: FileButtonProps) {
  function handleSelect(files: FileList | null) {
    const file = files?.item(0);

    if (file) {
      onSelect(file);
    }
  }

  return (
    <FileTrigger acceptedFileTypes={[...acceptedFileTypes]} onSelect={handleSelect}>
      <Button {...buttonProps} />
    </FileTrigger>
  );
}
