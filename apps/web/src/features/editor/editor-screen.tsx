import { useEffect, useRef } from "react";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { IconButtonLink } from "@/ui/icon-button-link";
import { CloseIcon } from "@/ui/icons";
import { StampCanvas } from "./canvas/stamp-canvas";
import { EditorToolbar } from "./controls/editor-toolbar";
import { SelectionColorPicker } from "./controls/selection-color-picker";
import { usePhotoUpload } from "./photos/use-photo-upload";
import { isSameArtwork } from "./saving/is-same-artwork";
import { SaveActions } from "./saving/save-actions";
import { useStampWrite } from "./saving/use-stamp-write";
import { getOpenedArtwork, getPerfume, type EditedStamp } from "./state/edited-stamp";
import { useEditorDispatch, useEditorState } from "./state/editor-provider";
import { getArtworkFields } from "./state/editor-state";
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
  const perfume = getPerfume(editedStamp);
  const artwork = getArtworkFields(state);
  const isNew = editedStamp.kind === "new";
  const isLocked = write.isPending || write.isSuccess;
  let placeholderUrl = null;
  let hasUnsavedChanges = true;

  if (editedStamp.kind === "existing") {
    placeholderUrl = editedStamp.stamp.thumbnailUrl;
    hasUnsavedChanges = !isSameArtwork(artwork, getOpenedArtwork(editedStamp.stamp));
  }

  useEffect(() => {
    if (isNew) {
      headingRef.current?.focus();
    }
  }, [isNew]);

  return (
    <div className={styles.screen}>
      <div className={styles.header}>
        <h1 ref={headingRef} className={styles.title} tabIndex={-1}>
          {perfume.name}
        </h1>
        <p className={styles.brand}>{perfume.brand.name}</p>
      </div>
      <div className={styles.close}>
        <IconButtonLink href={COLLECTION_ROUTE} label="Close">
          <CloseIcon />
        </IconButtonLink>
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
    </div>
  );
}
