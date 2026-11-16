import "../../../../apps/web/src/styles/globals.css";
import { buttonStyle } from "../button-style/definition";
import { stageControls } from "../registry";
import { controlDefaults, controlVars, useRootCssVars } from "../root-css-vars";
import { useExploration } from "../use-exploration";
import { CreateScreen } from "./create-screen";
import { createScend, dropZoneControls, listControls, searchControls, switchControls } from "./definition";
import { LabAddForm } from "./lab-add-form";
import { LabDropZone } from "./lab-drop-zone";
import { LabSearchField } from "./lab-search-field";
import { LabSwitch } from "./lab-switch";
import "../button-style/button-style.css";
import "./create-scend.css";

const ticketControls = stageControls(buttonStyle.stage, "ticket");

export default function CreateScendPage() {
  const { current, values, key } = useExploration("create-scend");

  useRootCssVars([
    ...controlVars("bs", ticketControls, controlDefaults(ticketControls)),
    ...controlVars("cb", switchControls, controlDefaults(switchControls)),
    ...controlVars("sf", searchControls, controlDefaults(searchControls)),
    ...controlVars("dz", dropZoneControls, controlDefaults(dropZoneControls)),
    ...controlVars("sl", listControls, controlDefaults(listControls)),
    ...controlVars("af", stageControls(createScend.stage, current), values),
  ]);

  return (
    <main key={key} className="cs">
      <CreateScreen
        initialQuery="Rose Prick"
        isAddingOwnAtStart
        renderPhotoDropZone={() => <LabDropZone />}
        renderBackgroundOption={({ isSelected, onChange }) => (
          <LabSwitch isSelected={isSelected} onChange={onChange}>
            Remove background
          </LabSwitch>
        )}
        renderFragranceField={({ query, items, chosenId, onQueryChange, onChoose, onAddOwn }) => (
          <LabSearchField
            inputValue={query}
            items={items}
            selectedId={chosenId}
            onInputChange={onQueryChange}
            onSelect={onChoose}
            onAddOwn={onAddOwn}
          />
        )}
        renderAddForm={({ defaultName, onAdd }) => <LabAddForm look={current} defaultName={defaultName} onAdd={onAdd} />}
      />
    </main>
  );
}
