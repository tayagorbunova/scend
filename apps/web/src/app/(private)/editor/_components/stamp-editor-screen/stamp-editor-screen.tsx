"use client";

import { useEffect, useRef } from "react";
import type { StampDesign } from "@scend/contracts";
import { fraunces } from "@/styles/fonts";
import EditorActions from "../editor-actions/editor-actions";
import { PictureExportError } from "../stamp-editor/export-stamp-picture";
import StampEditor, { type StampEditorHandle } from "../stamp-editor/stamp-editor";
import { StampEditorStoreProvider } from "../stamp-editor/store";
import type { PhotoUrls } from "../stamp-editor/types";
import type { EditedStamp } from "../types";
import styles from "./stamp-editor-screen.module.css";

const EDITOR_NOT_READY_MESSAGE = "The editor is still loading. Please try again in a moment.";

type StampEditorScreenProps = {
  editedStamp: EditedStamp;
  initialDesign: StampDesign;
  initialPhotoUrls?: PhotoUrls;
  focusHeadingOnMount?: boolean;
};

export default function StampEditorScreen({
  editedStamp,
  initialDesign,
  initialPhotoUrls,
  focusHeadingOnMount = false,
}: StampEditorScreenProps) {
  const editorRef = useRef<StampEditorHandle>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  let headingTabIndex: number | undefined;

  if (focusHeadingOnMount) {
    headingTabIndex = -1;
  }

  useEffect(() => {
    if (focusHeadingOnMount) {
      headingRef.current?.focus();
    }
  }, [focusHeadingOnMount]);

  async function exportPicture() {
    const editor = editorRef.current;

    if (!editor) {
      throw new PictureExportError(EDITOR_NOT_READY_MESSAGE);
    }

    return editor.exportPicture();
  }

  return (
    <main className={styles.page}>
      <h1 ref={headingRef} className={fraunces.className} tabIndex={headingTabIndex}>
        Stamp editor
      </h1>
      <StampEditorStoreProvider initialStamp={initialDesign} initialPhotoUrls={initialPhotoUrls}>
        <EditorActions
          editedStamp={editedStamp}
          initialDesign={initialDesign}
          exportPicture={exportPicture}
        />
        <StampEditor ref={editorRef} />
      </StampEditorStoreProvider>
    </main>
  );
}
