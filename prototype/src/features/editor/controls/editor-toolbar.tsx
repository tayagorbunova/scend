import { MAX_TEXT_BLOCKS } from "@scend/contracts";
import { useRef } from "react";
import { IconButton } from "@/ui/icon-button";
import { BorderIcon, EffectIcon, ImageIcon, LayersIcon, TextIcon } from "@/ui/icons";
import { BorderControls } from "@/lab/stamp-border/border-controls";
import { PopoverTrigger } from "@/ui/popover";
import { Toolbar } from "@/ui/toolbar";
import type { PhotoUpload } from "../photos/use-photo-upload";
import { useEditorDispatch, useEditorState } from "../state/editor-provider";
import { EffectsControls } from "./effects-controls";
import { LayersList } from "./layers-list";
import { PhotoControls } from "./photo-controls";

type EditorToolbarProps = {
  photoUpload: PhotoUpload;
};

export function EditorToolbar({ photoUpload }: EditorToolbarProps) {
  const state = useEditorState();
  const dispatch = useEditorDispatch();
  const toolbarRef = useRef<HTMLDivElement>(null);

  function handleAddText() {
    dispatch({ type: "addText", id: crypto.randomUUID() });
  }

  return (
    <Toolbar ref={toolbarRef} label="Stamp tools">
      <PopoverTrigger
        triggerRef={toolbarRef}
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
        triggerRef={toolbarRef}
        title="Effects"
        trigger={
          <IconButton variant="ghost" label="Effects" tooltipPlacement="top">
            <EffectIcon />
          </IconButton>
        }
      >
        <EffectsControls />
      </PopoverTrigger>
      <PopoverTrigger
        triggerRef={toolbarRef}
        title="Border"
        width="wide"
        trigger={
          <IconButton variant="ghost" label="Border" tooltipPlacement="top">
            <BorderIcon />
          </IconButton>
        }
      >
        <BorderControls />
      </PopoverTrigger>
      <IconButton
        variant="ghost"
        label="Add text"
        tooltipPlacement="top"
        isDisabled={state.texts.length >= MAX_TEXT_BLOCKS}
        onPress={handleAddText}
      >
        <TextIcon />
      </IconButton>
      <PopoverTrigger
        triggerRef={toolbarRef}
        title="Photo"
        trigger={
          <IconButton variant="ghost" label="Photo" tooltipPlacement="top">
            <ImageIcon />
          </IconButton>
        }
      >
        <PhotoControls upload={photoUpload} />
      </PopoverTrigger>
    </Toolbar>
  );
}
