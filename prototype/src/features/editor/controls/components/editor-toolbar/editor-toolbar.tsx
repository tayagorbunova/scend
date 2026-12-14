import { MAX_TEXT_BLOCKS } from "@scend/contracts";
import { useRef } from "react";
import { IconButton } from "@/ui/icon-button";
import { EdgeIcon, EffectIcon, FrameIcon, ImageIcon, LayersIcon, TextIcon } from "@/ui/icons";
import { PopoverTrigger } from "@/ui/popover";
import { Toolbar } from "@/ui/toolbar";
import type { PhotoUpload } from "../../../photos/hooks/use-photo-upload";
import { useEditorActions, useEditorStore } from "../../../state/editor-provider";
import { EdgeControls } from "../edge-controls/edge-controls";
import { FrameControls } from "../frame-controls/frame-controls";
import { EffectsControls } from "../effects-controls/effects-controls";
import { AddImageButton } from "../add-image-button/add-image-button";
import { ImagesControls } from "../images-controls/images-controls";
import { LayersList } from "../layers-list/layers-list";
import { GridToggle } from "@/lab/editor-grid/grid-toggle";

type EditorToolbarProps = {
  photoUpload: PhotoUpload;
};

export function EditorToolbar({ photoUpload }: EditorToolbarProps) {
  const textCount = useEditorStore((state) => state.texts.length);
  const { addText } = useEditorActions();
  const toolbarRef = useRef<HTMLDivElement>(null);

  return (
    <Toolbar ref={toolbarRef} label="Stamp tools">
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
      <IconButton
        variant="ghost"
        label="Add text"
        tooltipPlacement="top"
        isDisabled={textCount >= MAX_TEXT_BLOCKS}
        onPress={() => addText(crypto.randomUUID())}
      >
        <TextIcon />
      </IconButton>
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
      <GridToggle />
    </Toolbar>
  );
}
