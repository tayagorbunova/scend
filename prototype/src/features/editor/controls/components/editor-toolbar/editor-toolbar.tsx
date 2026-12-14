import { useEffect, useRef } from "react";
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
import { AddTextButton, openForState, TextPanel } from "@/lab/text-popover/text-panel";
import { useExploration } from "@/lab/use-exploration";

type EditorToolbarProps = {
  photoUpload: PhotoUpload;
};

export function EditorToolbar({ photoUpload }: EditorToolbarProps) {
  const toolbarRef = useRef<HTMLDivElement>(null);
  const textButtonRef = useRef<HTMLButtonElement>(null);

  useExploration("text-popover");

  useEffect(() => {
    const timer = setTimeout(() => openForState(textButtonRef.current));

    return () => clearTimeout(timer);
  }, []);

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
        title="Text"
        titleAction={<AddTextButton />}
        isFullBleed
        trigger={
          <IconButton ref={textButtonRef} variant="ghost" label="Text" tooltipPlacement="top">
            <TextIcon />
          </IconButton>
        }
      >
        <TextPanel />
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
    </Toolbar>
  );
}
