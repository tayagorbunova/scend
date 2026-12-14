import { MAX_TEXT_BLOCKS } from "@scend/contracts";
import { useRef } from "react";
import { IconButton } from "@/ui/icon-button";
import { BorderIcon, EffectIcon, ImageIcon, LayersIcon, TextIcon } from "@/ui/icons";
import { PopoverTrigger } from "@/ui/popover";
import { Toolbar } from "@/ui/toolbar";
import { EdgeControls } from "@/lab/stamp-edge/edge-controls";
import { FrameIcon } from "@/lab/stamp-edge/frame-icon";
import { useEdgeFixture } from "@/lab/stamp-edge/use-edge-fixture";
import type { PhotoUpload } from "../../../photos/hooks/use-photo-upload";
import { useEditorActions, useEditorStore } from "../../../state/editor-provider";
import { BorderControls } from "../border-controls/border-controls";
import { EffectsControls } from "../effects-controls/effects-controls";
import { AddImageButton } from "../add-image-button/add-image-button";
import { ImagesControls } from "../images-controls/images-controls";
import { LayersList } from "../layers-list/layers-list";

type EditorToolbarProps = {
  photoUpload: PhotoUpload;
};

export function EditorToolbar({ photoUpload }: EditorToolbarProps) {
  const textCount = useEditorStore((state) => state.texts.length);
  const { addText } = useEditorActions();
  const toolbarRef = useRef<HTMLDivElement>(null);
  const edgeFixture = useEdgeFixture();

  return (
    <Toolbar ref={toolbarRef} label="Stamp tools">
      <PopoverTrigger
        triggerRef={toolbarRef}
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
        key={edgeFixture.key}
        triggerRef={toolbarRef}
        title="Edge"
        defaultOpen={edgeFixture.isPanelOpen}
        trigger={
          <IconButton variant="ghost" label="Edge" tooltipPlacement="top">
            <BorderIcon />
          </IconButton>
        }
      >
        <EdgeControls />
      </PopoverTrigger>
      <PopoverTrigger
        triggerRef={toolbarRef}
        trigger={
          <IconButton variant="ghost" label="Frame" tooltipPlacement="top">
            <FrameIcon />
          </IconButton>
        }
      >
        <BorderControls />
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
