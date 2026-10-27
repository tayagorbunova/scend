import { useEffect, useRef } from "react";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { IconButtonLink } from "@/ui/icon-button-link";
import { CloseIcon } from "@/ui/icons";
import { StampCanvas } from "../../canvas/components/stamp-canvas/stamp-canvas";
import { EditorToolbar } from "../../controls/components/editor-toolbar/editor-toolbar";
import { SelectionColorPicker } from "../../controls/components/selection-color-picker/selection-color-picker";
import { usePhotoUpload } from "../../photos/hooks/use-photo-upload";
import { isSameArtwork } from "./is-same-artwork";
import { SaveActions } from "../../saving/components/save-actions/save-actions";
import { useStampWrite } from "../../saving/hooks/use-stamp-write";
import { getOpenedArtwork, getFragrance, type EditedStamp } from "../../state/edited-stamp";
import { useEditorDispatch, useEditorState } from "../../state/editor-provider";
import { getArtworkFields } from "../../state/editor-state";
import styles from "./editor-screen.module.css";

type EditorScreenProps = {
  editedStamp: EditedStamp;
};

export function EditorScreen({ editedStamp }: EditorScreenProps) {
  const state = useEditorState();
  const dispatch = useEditorDispatch();
  const photoUpload = usePhotoUpload((photo) => dispatch({ type: "placePhoto", photo }));
  const { canvasRef, write } = useStampWrite();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const fragrance = getFragrance(editedStamp);
  const artwork = getArtworkFields(state);
  const isLocked = write.isPending || write.isSuccess;
  let placeholderUrl = null;
  let hasUnsavedChanges = true;

  if (editedStamp.kind === "existing") {
    placeholderUrl = editedStamp.stamp.thumbnailUrl;
    hasUnsavedChanges = !isSameArtwork(artwork, getOpenedArtwork(editedStamp.stamp));
  }

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div className={styles.screen}>
      <div className={styles.header}>
        <h1 ref={headingRef} className={styles.title} tabIndex={-1}>
          {fragrance.name}
        </h1>
        <p className={styles.brand}>{fragrance.brand.name}</p>
      </div>
      <div className={styles.close}>
        <IconButtonLink href={COLLECTION_ROUTE} label="Close">
          <CloseIcon />
        </IconButtonLink>
      </div>
      <div className={styles.save}>
        <SaveActions
          editedStamp={editedStamp}
          artwork={artwork}
          hasUnsavedChanges={hasUnsavedChanges}
          isEditingText={state.interaction.kind === "text" && state.interaction.isEditing}
          isUploadingPhoto={photoUpload.isPending}
          write={write}
        />
      </div>
      <div className={styles.editor} inert={isLocked}>
        <StampCanvas ref={canvasRef} placeholderUrl={placeholderUrl} />
      </div>
      <div className={styles.colors} inert={isLocked}>
        <SelectionColorPicker />
      </div>
      <div className={styles.tools} inert={isLocked}>
        <EditorToolbar photoUpload={photoUpload} />
      </div>
    </div>
  );
}
