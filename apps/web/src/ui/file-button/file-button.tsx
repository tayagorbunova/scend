"use client";

import type { ComponentProps } from "react";
import { FileTrigger } from "react-aria-components";
import Button from "../button/button";

type FileButtonProps = Omit<ComponentProps<typeof Button>, "onPress"> & {
  acceptedFileTypes?: string[];
  onSelect: (files: File[]) => void;
};

export default function FileButton({
  acceptedFileTypes,
  onSelect,
  ...buttonProps
}: FileButtonProps) {
  function handleSelect(fileList: FileList | null) {
    if (!fileList) {
      return;
    }

    onSelect(Array.from(fileList));
  }

  return (
    <FileTrigger acceptedFileTypes={acceptedFileTypes} onSelect={handleSelect}>
      <Button {...buttonProps} />
    </FileTrigger>
  );
}
