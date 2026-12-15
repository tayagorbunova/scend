import { IconButton } from "@/ui/icon-button";
import { RedoIcon, UndoIcon } from "@/ui/icons";
import { VisuallyHidden } from "@/ui/visually-hidden";
import panelStyles from "../../styles/side-panel.module.css";
import type { HistoryCommands } from "../../../hooks/use-history-commands";
import styles from "./history-rail.module.css";

type HistoryRailProps = Omit<HistoryCommands, "handleKeyDown">;

export function HistoryRail({
  undoRef,
  redoRef,
  canUndo,
  canRedo,
  announcement,
  run,
}: HistoryRailProps) {
  return (
    <div className={`${panelStyles.panel} ${styles.rail}`}>
      <IconButton
        ref={undoRef}
        variant="ghost"
        label="Undo"
        tooltipPlacement="left"
        isDisabled={!canUndo}
        onPress={() => run("undo")}
      >
        <UndoIcon />
      </IconButton>
      <IconButton
        ref={redoRef}
        variant="ghost"
        label="Redo"
        tooltipPlacement="left"
        isDisabled={!canRedo}
        onPress={() => run("redo")}
      >
        <RedoIcon />
      </IconButton>
      <VisuallyHidden role="status">{announcement}</VisuallyHidden>
    </div>
  );
}
