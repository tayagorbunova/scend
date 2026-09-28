import { useRef } from "react";
import { MAX_TEXT_BLOCKS } from "@scend/contracts";
import { IconButton } from "@/ui/icon-button";
import { EffectIcon, ImageIcon, LayersIcon, TextIcon } from "@/ui/icons";
import { PopoverTrigger } from "@/ui/popover";
import { Toolbar } from "@/ui/toolbar";
import { useStampEditorStore } from "../../store";
import EffectsControls from "../effects-controls/effects-controls";
import LayersList from "../layers-list/layers-list";
import PhotoControls from "../photo-controls/photo-controls";
import styles from "./editor-toolbar.module.css";

export default function EditorToolbar() {
  const canAddText = useStampEditorStore((state) => state.stamp.texts.length < MAX_TEXT_BLOCKS);
  const addText = useStampEditorStore((state) => state.addText);

  const toolbarRef = useRef<HTMLDivElement>(null);

  return (
    <Toolbar ref={toolbarRef} label="Stamp tools">
      <PopoverTrigger
        anchorRef={toolbarRef}
        title="Layers"
        trigger={
          <IconButton variant="ghost" label="Layers" tooltipPlacement="top">
            <LayersIcon />
          </IconButton>
        }
      >
        <LayersList />
      </PopoverTrigger>
      <PopoverTrigger
        anchorRef={toolbarRef}
        title="Effects"
        trigger={
          <IconButton variant="ghost" label="Effects" tooltipPlacement="top">
            <EffectIcon />
          </IconButton>
        }
      >
        <EffectsControls />
      </PopoverTrigger>
      <IconButton
        variant="ghost"
        label="Add text"
        tooltipPlacement="top"
        isDisabled={!canAddText}
        onPress={addText}
      >
        <TextIcon />
      </IconButton>
      <PopoverTrigger
        anchorRef={toolbarRef}
        title="Photo"
        trigger={
          <IconButton variant="ghost" label="Photo" tooltipPlacement="top">
            <ImageIcon />
          </IconButton>
        }
      >
        <div className={styles.photo}>
          <PhotoControls />
        </div>
      </PopoverTrigger>
    </Toolbar>
  );
}
