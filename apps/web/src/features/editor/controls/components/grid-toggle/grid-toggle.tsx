import { GridIcon } from "@/ui/icons";
import { IconToggleButton } from "@/ui/icon-toggle-button";
import { setGridShown, useIsGridShown } from "../../../hooks/use-is-grid-shown";
import panelStyles from "../../styles/side-panel.module.css";

export function GridToggle() {
  const isGridShown = useIsGridShown();

  return (
    <div className={panelStyles.panel}>
      <IconToggleButton
        label="Grid"
        tooltipPlacement="left"
        isSelected={isGridShown}
        onChange={setGridShown}
      >
        <GridIcon />
      </IconToggleButton>
    </div>
  );
}
