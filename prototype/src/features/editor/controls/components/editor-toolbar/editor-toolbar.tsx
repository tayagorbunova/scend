import { useRef } from "react";
import { IconButton } from "@/ui/icon-button";
import { EdgeIcon, EffectIcon, FrameIcon, ImageIcon, LayersIcon, TextIcon } from "@/ui/icons";
import { PopoverTrigger } from "@/ui/popover";
import { Toolbar } from "@/ui/toolbar";
import type { PhotoUpload } from "../../../photos/hooks/use-photo-upload";
import { EdgeControls } from "../edge-controls/edge-controls";
import { FrameControls } from "../frame-controls/frame-controls";
import { GrainControls } from "../grain-controls/grain-controls";
import { AddImageButton } from "../add-image-button/add-image-button";
import { ImagesControls } from "../images-controls/images-controls";
import { LayersList } from "../layers-list/layers-list";
import { TextControls } from "../text-controls/text-controls";
import { useExploration } from "@/lab/use-exploration";
import { HistoryButtons } from "@/lab/editor-history/history-buttons";
import historyStyles from "@/lab/editor-history/history.module.css";

type EditorToolbarProps = {
  photoUpload: PhotoUpload;
};

export function EditorToolbar({ photoUpload }: EditorToolbarProps) {
  const toolbarRef = useRef<HTMLDivElement>(null);
  const { current, values } = useExploration("editor-history");
  const divider = values.divider === "Line" ? historyStyles.line : values.divider === "Space" ? historyStyles.space : null;
  const history = current === "toolbar" && (
    <>
      {values.side === "End" && divider && <span className={divider} />}
      <HistoryButtons values={values} variant="ghost" tooltipPlacement="top" />
      {values.side === "Start" && divider && <span className={divider} />}
    </>
  );

  return (
    <Toolbar ref={toolbarRef} label="Stamp tools">
      {values.side === "Start" && history}
      <PopoverTrigger
        triggerRef={toolbarRef}
        isNonModal
        title="Layers"
        isFullBleed
        trigger={
          <IconButton variant="ghost" label="Layers" tooltipPlacement="top">
            <LayersIcon />
          </IconButton>
        }
      >
        <LayersList />
      </PopoverTrigger>
      <PopoverTrigger
        triggerRef={toolbarRef}
        isNonModal
        title="Grain"
        trigger={
          <IconButton variant="ghost" label="Grain" tooltipPlacement="top">
            <EffectIcon />
          </IconButton>
        }
      >
        <GrainControls />
      </PopoverTrigger>
      <PopoverTrigger
        triggerRef={toolbarRef}
        isNonModal
        title="Edge"
        trigger={
          <IconButton variant="ghost" label="Edge" tooltipPlacement="top">
            <EdgeIcon />
          </IconButton>
        }
      >
        <EdgeControls />
      </PopoverTrigger>
      <PopoverTrigger
        triggerRef={toolbarRef}
        isNonModal
        trigger={
          <IconButton variant="ghost" label="Frame" tooltipPlacement="top">
            <FrameIcon />
          </IconButton>
        }
      >
        <FrameControls />
      </PopoverTrigger>
      <PopoverTrigger
        triggerRef={toolbarRef}
        isNonModal
        isFullBleed
        trigger={
          <IconButton variant="ghost" label="Text" tooltipPlacement="top">
            <TextIcon />
          </IconButton>
        }
      >
        <TextControls />
      </PopoverTrigger>
      <PopoverTrigger
        triggerRef={toolbarRef}
        isNonModal
        title="Images"
        titleAction={<AddImageButton upload={photoUpload} />}
        trigger={
          <IconButton variant="ghost" label="Images" tooltipPlacement="top">
            <ImageIcon />
          </IconButton>
        }
      >
        <ImagesControls upload={photoUpload} />
      </PopoverTrigger>
      {values.side === "End" && history}
    </Toolbar>
  );
}
