import type { Stamp } from "@scend/contracts";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { IconButtonLink } from "@/ui/icon-button-link";
import { CloseIcon } from "@/ui/icons";
import styles from "./editor-screen.module.css";

type EditorScreenProps = {
  perfume: Stamp["perfume"];
};

export function EditorScreen({ perfume }: EditorScreenProps) {
  return (
    <div className={styles.screen}>
      <div className={styles.header}>
        <h1 className={styles.title}>{perfume.name}</h1>
        <p className={styles.brand}>{perfume.brand.name}</p>
      </div>
      <div className={styles.close}>
        <IconButtonLink href={COLLECTION_ROUTE} label="Close">
          <CloseIcon />
        </IconButtonLink>
      </div>
    </div>
  );
}
