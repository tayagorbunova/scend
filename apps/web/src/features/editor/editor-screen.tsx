import type { Stamp } from "@scend/contracts";
import { useEffect, useRef } from "react";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { IconButtonLink } from "@/ui/icon-button-link";
import { CloseIcon } from "@/ui/icons";
import { StampCanvas } from "./canvas/stamp-canvas";
import { EditorToolbar } from "./controls/editor-toolbar";
import { SelectionColorPicker } from "./controls/selection-color-picker";
import { usePhotoUpload } from "./photos/use-photo-upload";
import { useEditorDispatch } from "./state/editor-provider";
import styles from "./editor-screen.module.css";

type EditorScreenProps = {
  perfume: Stamp["perfume"];
  placeholderUrl: Stamp["thumbnailUrl"] | null;
  shouldFocusHeading?: boolean;
};

export function EditorScreen({
  perfume,
  placeholderUrl,
  shouldFocusHeading = false,
}: EditorScreenProps) {
  const dispatch = useEditorDispatch();
  const photoUpload = usePhotoUpload((photo) => dispatch({ type: "placePhoto", photo }));
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (shouldFocusHeading) {
      headingRef.current?.focus();
    }
  }, [shouldFocusHeading]);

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
      <div className={styles.editor}>
        <StampCanvas placeholderUrl={placeholderUrl} />
      </div>
      <div className={styles.colors}>
        <SelectionColorPicker />
      </div>
      <div className={styles.tools}>
        <EditorToolbar photoUpload={photoUpload} />
      </div>
    </div>
  );
}
