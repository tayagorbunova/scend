"use client";

import { useEffect, useRef } from "react";
import type { Stamp, StampDesign, StampFragrance } from "@scend/contracts";
import EditorActions from "../editor-actions/editor-actions";
import { PictureExportError } from "../stamp-editor/export-stamp-picture";
import { EditorToolbar, StampControls, TextControls } from "../stamp-editor/components";
import StampEditor, { type StampEditorHandle } from "../stamp-editor/stamp-editor";
import { StampEditorStoreProvider } from "../stamp-editor/store";
import type { PhotoUrls } from "../stamp-editor/types";
import type { EditedStamp } from "../types";
import styles from "./stamp-editor-screen.module.css";

const EDITOR_NOT_READY_MESSAGE = "The editor is still loading. Please try again in a moment.";

type StampEditorScreenProps = {
  editedStamp: EditedStamp;
  fragrance: StampFragrance;
  initialDesign: StampDesign;
  initialPhotoUrls?: PhotoUrls;
  placeholderThumbnailUrl?: Stamp["thumbnailUrl"];
  focusHeadingOnMount?: boolean;
};

export default function StampEditorScreen({
  editedStamp,
  fragrance,
  initialDesign,
  initialPhotoUrls,
  placeholderThumbnailUrl,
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
    <StampEditorStoreProvider initialStamp={initialDesign} initialPhotoUrls={initialPhotoUrls}>
      <div className={styles.screen}>
        <header className={styles.header}>
          <h1 ref={headingRef} className={styles.title} tabIndex={headingTabIndex}>
            {fragrance.name}
          </h1>
          <p className={styles.brand}>{fragrance.brand.name}</p>
        </header>
        <EditorActions
          editedStamp={editedStamp}
          initialDesign={initialDesign}
          exportPicture={exportPicture}
        />
        <div className={styles.editor}>
          <StampEditor ref={editorRef} placeholderThumbnailUrl={placeholderThumbnailUrl} />
        </div>
        <div className={styles.tools}>
          <EditorToolbar />
        </div>
      </div>
      <div className={styles.legacyControls}>
        <StampControls />
        <TextControls />
      </div>
    </StampEditorStoreProvider>
  );
}
