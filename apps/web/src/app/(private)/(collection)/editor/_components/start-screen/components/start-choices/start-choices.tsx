import { PHOTO_TYPES } from "@scend/contracts";
import { Button } from "@/ui/button";
import { FileButton } from "@/ui/file-button";
import styles from "./start-choices.module.css";

type StartChoicesProps = {
  onPhotoSelect: (photo: File) => void;
  onSearchByName: () => void;
};

export default function StartChoices({ onPhotoSelect, onSearchByName }: StartChoicesProps) {
  function handlePhotoSelect(files: File[]) {
    const [photo] = files;

    if (!photo) {
      return;
    }

    onPhotoSelect(photo);
  }

  return (
    <div className={styles.choices}>
      <FileButton acceptedFileTypes={[...PHOTO_TYPES]} onSelect={handlePhotoSelect}>
        Photo
      </FileButton>
      <Button variant="secondary" onPress={onSearchByName}>
        Search by name
      </Button>
    </div>
  );
}
