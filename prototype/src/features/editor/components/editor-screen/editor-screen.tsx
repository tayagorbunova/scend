import { useEffect, useRef } from "react";
import { usePanelHref } from "@/lib/panel/use-panel";
import { IconButtonLink } from "@/ui/icon-button-link";
import { CloseIcon } from "@/ui/icons";
import { StampCanvas } from "../../canvas/components/stamp-canvas/stamp-canvas";
import { EditorToolbar } from "../../controls/components/editor-toolbar/editor-toolbar";
import { GridToggle } from "../../controls/components/grid-toggle/grid-toggle";
import { SelectionColorPicker } from "../../controls/components/selection-color-picker/selection-color-picker";
import { usePhotoUpload } from "../../photos/hooks/use-photo-upload";
import { isSameArtwork } from "./is-same-artwork";
import { SaveActions } from "../../saving/components/save-actions/save-actions";
import { useStampWrite } from "../../saving/hooks/use-stamp-write";
import { getArtworkFields, getOpenedArtwork } from "../../helpers/editor-artwork";
import { getClosePanel, getFragrance } from "../../helpers/edited-stamp";
import type { EditedStamp } from "../../types/edited-stamp";
import { useEditorActions, useEditorStore } from "../../state/editor-provider";
import { selectIsEditingText } from "../../state/editor-selectors";
import styles from "./editor-screen.module.css";
import { useExploration } from "@/lab/use-exploration";
import { HistoryButtons, useEditorHistory } from "@/lab/editor-history/history-buttons";
import historyStyles from "@/lab/editor-history/history.module.css";

type EditorScreenProps = {
  editedStamp: EditedStamp;
};

export function EditorScreen({ editedStamp }: EditorScreenProps) {
  const state = useEditorStore((current) => current);
  const { addPhoto } = useEditorActions();
  const photoUpload = usePhotoUpload({ defaultRemoveBackground: false, onUploaded: addPhoto });
  const { canvasRef, write } = useStampWrite();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const panelHref = usePanelHref();
  const fragrance = getFragrance(editedStamp);
  const artwork = getArtworkFields(state);
  const isLocked = write.isPending || write.isSuccess;
  const exploration = useExploration("editor-history");
  const { values } = exploration;
  const rail = exploration.current === "rail" && (
    <div className={historyStyles.rail}>
      <HistoryButtons values={values} variant="ghost" tooltipPlacement="left" />
    </div>
  );
  let placeholderUrl = null;
  let hasUnsavedChanges = true;

  if (editedStamp.kind === "existing") {
    placeholderUrl = editedStamp.stamp.thumbnailUrl;
    hasUnsavedChanges = !isSameArtwork(artwork, getOpenedArtwork(editedStamp.stamp));
  }

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  useEditorHistory(values, isLocked);

  return (
    <div className={styles.screen}>
      <div className={styles.header}>
        <h1 ref={headingRef} className={styles.title} tabIndex={-1}>
          {fragrance.name}
        </h1>
        <p className={styles.brand}>{fragrance.brand.name}</p>
      </div>
      <div className={`${styles.close} ${historyStyles.header}`} style={{ gap: `${values.gap}px` }}>
        {exploration.current === "header" && (
          <div className={historyStyles.pair} inert={isLocked}>
            <HistoryButtons
              values={values}
              variant={values.style === "Ghost" ? "ghost" : "tertiary"}
              tooltipPlacement="bottom"
            />
          </div>
        )}
        <IconButtonLink href={panelHref(getClosePanel(editedStamp))} label="Close">
          <CloseIcon />
        </IconButtonLink>
      </div>
      <div className={styles.editor} inert={isLocked}>
        <StampCanvas ref={canvasRef} placeholderUrl={placeholderUrl} />
      </div>
      <div className={styles.sideTools} inert={isLocked}>
        {values.position === "Above color" && rail}
        <SelectionColorPicker />
        <GridToggle />
        {values.position === "Below grid" && rail}
      </div>
      <div className={styles.tools} inert={isLocked}>
        <EditorToolbar photoUpload={photoUpload} />
      </div>
      <div className={styles.save}>
        <SaveActions
          editedStamp={editedStamp}
          artwork={artwork}
          hasUnsavedChanges={hasUnsavedChanges}
          isEditingText={selectIsEditingText(state)}
          isUploadingPhoto={photoUpload.isPending}
          write={write}
        />
      </div>
    </div>
  );
}
