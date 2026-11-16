import { PHOTO_TYPES, STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import { useRef, useState, type ReactNode } from "react";
import photoStyles from "../../../../apps/web/src/features/editor/start-screen/components/photo-drop-zone/photo-drop-zone.module.css";
import { STAMP_OUTLINE_PATH } from "../../../../apps/web/src/lib/stamp-outline-path";
import { Checkbox } from "../../../../apps/web/src/ui/checkbox";
import { ComboBox, type ComboBoxOption } from "../../../../apps/web/src/ui/combo-box";
import { FileDropZone } from "../../../../apps/web/src/ui/file-drop-zone";
import { ImageIcon } from "../../../../apps/web/src/ui/icons";
import { ConfirmPopover } from "../../../../apps/web/src/ui/popover";
import { LabButton, LabIconButton, useFakeSave } from "../button-style/lab-buttons";

const FRAGRANCES: ComboBoxOption[] = [
  { id: "br540", label: "Baccarat Rouge 540", description: "Maison Francis Kurkdjian · Extrait de Parfum" },
  { id: "santal", label: "Santal 33", description: "Le Labo · Eau de Parfum" },
  { id: "philo", label: "Philosykos", description: "Diptyque · Eau de Toilette" },
];

function noop() {}

function ThinCloseIcon() {
  return (
    <svg className="bs-thin-cross" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M1.5 1.5l13 13M14.5 1.5l-13 13" />
    </svg>
  );
}

type BackgroundOption = {
  isSelected: boolean;
  onChange: (isSelected: boolean) => void;
};

type FragranceField = {
  query: string;
  items: ComboBoxOption[];
  chosenId: ComboBoxOption["id"] | null;
  onQueryChange: (query: string) => void;
  onChoose: (id: ComboBoxOption["id"]) => void;
  onAddOwn: () => void;
};

type AddForm = {
  defaultName: string;
  onAdd: (name: string) => void;
};

type CreateScreenProps = {
  renderBackgroundOption?: (option: BackgroundOption) => ReactNode;
  renderFragranceField?: (field: FragranceField) => ReactNode;
  renderPhotoDropZone?: () => ReactNode;
  renderAddForm?: (form: AddForm) => ReactNode;
  initialQuery?: string;
  isAddingOwnAtStart?: boolean;
};

function renderAppCheckbox({ isSelected, onChange }: BackgroundOption) {
  return (
    <Checkbox isSelected={isSelected} onChange={onChange}>
      Remove background
    </Checkbox>
  );
}

function renderAppComboBox({ query, items, chosenId, onQueryChange, onChoose }: FragranceField) {
  return (
    <ComboBox
      label="Fragrance"
      isLabelHidden
      placeholder="Search by brand or name"
      variant="filled"
      inputValue={query}
      items={items}
      emptyMessage="No fragrances match."
      selectedId={chosenId}
      menuTrigger="focus"
      onInputChange={onQueryChange}
      onSelect={onChoose}
    />
  );
}

function renderAppDropZone() {
  return (
    <FileDropZone label="Upload photo" dropLabel="Drop or paste a photo" acceptedFileTypes={PHOTO_TYPES} onSelect={noop}>
      {({ isDropTarget, isHovered }) => (
        <span
          className={photoStyles.stamp}
          data-drop-target={isDropTarget || undefined}
          data-hovered={isHovered || undefined}
        >
          <svg className={photoStyles.shape} viewBox={`0 0 ${STAMP_WIDTH} ${STAMP_HEIGHT}`} aria-hidden="true">
            <path className={photoStyles.paper} d={STAMP_OUTLINE_PATH} />
            <path className={photoStyles.outline} d={STAMP_OUTLINE_PATH} />
          </svg>
          <span className={photoStyles.prompt}>
            <span className={photoStyles.promptIcon}>
              <ImageIcon />
            </span>
            Upload photo
          </span>
        </span>
      )}
    </FileDropZone>
  );
}

export function CreateScreen({
  renderBackgroundOption = renderAppCheckbox,
  renderFragranceField = renderAppComboBox,
  renderPhotoDropZone = renderAppDropZone,
  renderAddForm,
  initialQuery = "",
  isAddingOwnAtStart = false,
}: CreateScreenProps) {
  const [removeBackground, setRemoveBackground] = useState(true);
  const [query, setQuery] = useState(initialQuery);
  const [chosenId, setChosenId] = useState<ComboBoxOption["id"] | null>(null);
  const [isLeaving, setLeaving] = useState(false);
  const [isAddingOwn, setAddingOwn] = useState(isAddingOwnAtStart);
  const closeRef = useRef<HTMLDivElement>(null);
  const continuing = useFakeSave();
  const items = FRAGRANCES.filter((item) => item.label.toLowerCase().includes(query.toLowerCase()));

  function changeQuery(nextQuery: string) {
    setQuery(nextQuery);
    setChosenId(null);
  }

  function addOwn(name: string) {
    setQuery(name);
    setAddingOwn(false);
  }

  function choose(id: ComboBoxOption["id"]) {
    setChosenId(id);
    setQuery(FRAGRANCES.find((item) => item.id === id)?.label ?? "");
  }

  return (
    <section className="bs-create" aria-label="Create a Scend">
      <h2 className="bs-create__title">Create a Scend</h2>
      <div ref={closeRef} className="bs-create__close">
        <LabIconButton kind="tertiary" label="Close" onPress={() => setLeaving(true)}>
          <ThinCloseIcon />
        </LabIconButton>
      </div>
      <ConfirmPopover
        triggerRef={closeRef}
        isOpen={isLeaving}
        title="Leave without creating your stamp?"
        placement="bottom end"
        actions={
          <>
            <LabButton kind="secondary" onPress={() => setLeaving(false)}>
              Keep creating
            </LabButton>
            <LabButton kind="primary" onPress={() => setLeaving(false)}>
              Leave
            </LabButton>
          </>
        }
        onOpenChange={setLeaving}
      >
        <p>Your photo and fragrance choice won’t be kept.</p>
      </ConfirmPopover>

      <div className="bs-create__content">
        <div className={`${photoStyles.photo} bs-create__photo`}>
          {renderPhotoDropZone()}
          {renderBackgroundOption({ isSelected: removeBackground, onChange: setRemoveBackground })}
        </div>

        <div className="bs-create__fields">
          {renderFragranceField({
            query,
            items,
            chosenId,
            onQueryChange: changeQuery,
            onChoose: choose,
            onAddOwn: () => setAddingOwn(true),
          })}
          {isAddingOwn && renderAddForm?.({ defaultName: query, onAdd: addOwn })}
          <div className="bs-create__continue">
            <LabButton kind="primary" isPending={continuing.isPending} onPress={continuing.save}>
              Continue
            </LabButton>
          </div>
        </div>
      </div>
    </section>
  );
}
