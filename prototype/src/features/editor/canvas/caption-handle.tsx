import type Konva from "konva";
import type { KonvaEventObject } from "konva/lib/Node";
import type { Vector2d } from "konva/lib/types";
import { Group, Rect } from "react-konva";
import { useEditorDispatch } from "@/features/editor/state/editor-provider";
import type { StampBorder } from "@/features/editor/state/editor-state";
import { getBorderWindow, getCaptionRatio } from "./border-layout";

const GRIP = { width: 32, height: 8, hitHeight: 16 };

const SELECTION_BLUE = "rgb(0, 161, 255)";

type CaptionHandleProps = {
  border: StampBorder;
  scale: number;
};

function keepVertical(this: Konva.Node, position: Vector2d) {
  return { x: this.absolutePosition().x, y: position.y };
}

function setCursor(event: KonvaEventObject<MouseEvent>, cursor: string) {
  const stage = event.target.getStage();

  if (stage) {
    stage.container().style.cursor = cursor;
  }
}

export function CaptionHandle({ border, scale }: CaptionHandleProps) {
  const dispatch = useEditorDispatch();
  const window = getBorderWindow(border);

  function handleDragMove(event: KonvaEventObject<DragEvent>) {
    dispatch({ type: "setCaptionRatio", captionRatio: getCaptionRatio(border, event.target.y()) });
  }

  return (
    <Group
      x={window.x}
      y={window.y + window.height}
      draggable
      dragBoundFunc={keepVertical}
      onDragMove={handleDragMove}
      onMouseEnter={(event) => setCursor(event, "ns-resize")}
      onMouseLeave={(event) => setCursor(event, "")}
    >
      <Rect
        y={-GRIP.hitHeight / 2 / scale}
        width={window.width}
        height={GRIP.hitHeight / scale}
        fill="transparent"
      />
      <Rect
        x={(window.width - GRIP.width / scale) / 2}
        y={-GRIP.height / 2 / scale}
        width={GRIP.width / scale}
        height={GRIP.height / scale}
        cornerRadius={GRIP.height / 2 / scale}
        fill="white"
        stroke={SELECTION_BLUE}
        strokeWidth={1 / scale}
      />
    </Group>
  );
}
