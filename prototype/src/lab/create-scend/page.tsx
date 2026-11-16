import "../../../../apps/web/src/styles/globals.css";
import { buttonStyle } from "../button-style/definition";
import { stageControls } from "../registry";
import { controlDefaults, controlVars, useRootCssVars } from "../root-css-vars";
import { useExploration } from "../use-exploration";
import { CreateScreen } from "./create-screen";
import { createScend } from "./definition";
import { LabCheckbox } from "./lab-checkbox";
import "../button-style/button-style.css";
import "./create-scend.css";

const ticketControls = stageControls(buttonStyle.stage, "ticket");

export default function CreateScendPage() {
  const { current, values, key } = useExploration("create-scend");

  useRootCssVars([
    ...controlVars("bs", ticketControls, controlDefaults(ticketControls)),
    ...controlVars("cb", stageControls(createScend.stage, current), values),
  ]);

  return (
    <main key={key} className="cs">
      <CreateScreen
        renderBackgroundOption={({ isSelected, onChange }) => (
          <LabCheckbox look={current} labelFont={String(values.labelFont)} isSelected={isSelected} onChange={onChange}>
            Remove background
          </LabCheckbox>
        )}
      />
    </main>
  );
}
